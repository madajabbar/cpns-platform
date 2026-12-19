/**
 * Data soal pertempuran — SATU-SATUNYA sumber penyajian soal battle.
 * Dibaca langsung dari shared/questions/ (bundel produksi build_konten.py).
 * SENGAAAJA tidak diimpor oleh web: set gated TIDAK boleh sampai ke browser.
 */
import * as fs from "fs";
import * as path from "path";

export interface Option {
  kunci: string;
  teks: string;
  skor: number;
}

export interface Question {
  id: string;
  subtes: string;
  topik: string;
  kesulitan: string;
  hp: number;
  pertanyaan: string;
  opsi: Option[];
  kunci_jawaban: string;
  pembahasan: string;
}

export interface FloorDef {
  key: string;
  nama: string;
  musuh: string;
  menara: string;
  deskripsi: string;
  exact: string[];
}

export interface TowerDef {
  subtes: string;
  nama: string;
  tagline: string;
  floors: FloorDef[];
}

/**
 * Cari direktori shared/ (bank soal server-only): env SHARED_DIR
 * menang, lalu naik dari __dirname. Di bundle Vercel Function,
 * shared/ hasil copy-shared.mjs berada di apps/api/shared dan
 * dinyatakan lewat includeFiles; di repo/Docker, shared/ root.
 * Kandidat wajib memuat subdir questions/ agar tidak salah ambil.
 */
function findSharedDir(): string {
  const fromEnv = process.env.SHARED_DIR;
  if (fromEnv && fs.existsSync(path.join(fromEnv, "questions"))) {
    return fromEnv;
  }
  let dir = __dirname;
  for (;;) {
    const candidate = path.join(dir, "shared");
    if (fs.existsSync(path.join(candidate, "questions"))) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error("shared/ tidak ditemukan");
}

const SHARED = findSharedDir();
const Q_DIR = path.join(SHARED, "questions");
const FLOORS_PATH = path.join(SHARED, "floors.json");

function loadJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

interface Pool {
  drill: Question[];
  tryout1: Question[];
  tryout2: Question[];
  // tryout3 hanya terisi untuk utbk (Try Out UTBK #3, batch 2d); CPNS #3
  // (tryout_03.json) belum terlayani karena tangga TKP-nya masih seri.
  tryout3: Question[];
  // Try Out #4 CPNS (batch 2b), hanya terisi untuk track cpns.
  tryout4?: Question[];
}

const poolCache = new Map<string, Pool>();
export function poolFor(track: string): Pool {
  const hit = poolCache.get(track);
  if (hit) return hit;
  const pool =
    track === "utbk"
      ? {
          drill: loadJson<Question[]>(path.join(Q_DIR, "utbk_drill_pool.json")),
          tryout1: loadJson<Question[]>(path.join(Q_DIR, "utbk_tryout_01.json")),
          tryout2: loadJson<Question[]>(path.join(Q_DIR, "utbk_tryout_02.json")),
          tryout3: loadJson<Question[]>(path.join(Q_DIR, "utbk_tryout_03.json")),
        }
      : {
          drill: loadJson<Question[]>(path.join(Q_DIR, "drill_pool.json")),
          tryout1: loadJson<Question[]>(path.join(Q_DIR, "tryout_01.json")),
          tryout2: loadJson<Question[]>(path.join(Q_DIR, "tryout_02.json")),
          tryout3: [],
          tryout4: loadJson<Question[]>(path.join(Q_DIR, "tryout_04.json")),
        };
  poolCache.set(track, pool);
  return pool;
}

const SUBTES_BY_TRACK: Record<string, readonly string[]> = {
  cpns: ["TWK", "TIU", "TKP"],
  utbk: ["PU", "PPU", "PBM", "PK", "LBI", "LBIng", "PM"],
};

export function subtesOrder(track: string): readonly string[] {
  return SUBTES_BY_TRACK[track] ?? SUBTES_BY_TRACK.cpns;
}

let floorsCache: { cpns: TowerDef[]; utbk: TowerDef[] } | null = null;
export function towersFor(track: string): TowerDef[] {
  if (!floorsCache) {
    floorsCache = loadJson<{ cpns: TowerDef[]; utbk: TowerDef[] }>(FLOORS_PATH);
  }
  const floors = floorsCache as { cpns: TowerDef[]; utbk: TowerDef[] };
  return track === "utbk" ? floors.utbk : floors.cpns;
}

/** Normalisasi label topik: huruf kecil, hanya alfanumerik (sama dgn web). */
export function normalizeTag(s: string): string {
  return (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function floorMatches(f: FloorDef, q: Question): boolean {
  const t = normalizeTag(q.topik || "");
  return f.exact.some((k) => t === k);
}

export function findFloor(key: string | undefined, track: string): (FloorDef & { subtes: string }) | undefined {
  if (!key) return undefined;
  for (const tw of towersFor(track)) {
    const f = tw.floors.find((x) => x.key === key);
    if (f) return { ...f, subtes: tw.subtes };
  }
  return undefined;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function allQuestions(track: string): Question[] {
  const p = poolFor(track);
  return [...p.drill, ...p.tryout1, ...p.tryout2, ...p.tryout3, ...(p.tryout4 ?? [])];
}

/** Cari soal berdasarkan id di seluruh pool (cpns & utbk). */
export function questionById(id: string): Question | undefined {
  for (const track of ["cpns", "utbk"]) {
    const found = allQuestions(track).find((q) => q.id === id);
    if (found) return found;
  }
  return undefined;
}

/** Drill: N soal acak dari pool drill track tsb, filter subtes. */
export function drillQuestions(subtes: string, track: string, n = 10): Question[] {
  return shuffle(poolFor(track).drill.filter((q) => q.subtes === subtes)).slice(0, n);
}

export function floorQuestions(f: FloorDef, track: string, n = 10): Question[] {
  return shuffle(allQuestions(track).filter((q) => floorMatches(f, q))).slice(0, n);
}

function ordered(qs: Question[], track: string): Question[] {
  const order = subtesOrder(track);
  return order.flatMap((st) => qs.filter((q) => q.subtes === st));
}

/** Bos: urut subtes resmi track (cpns TWK->TIU->TKP; utbk 7 subtes resmi). */
export function bossQuestions(track: string, tryoutId = 1): Question[] {
  const p = poolFor(track);
  if (tryoutId === 4 && p.tryout4) return ordered(p.tryout4, track);
  if (tryoutId === 3 && p.tryout3.length > 0) return ordered(p.tryout3, track);
  return ordered(tryoutId === 2 ? p.tryout2 : p.tryout1, track);
}

export function questionsByIds(ids: string[], track: string): Question[] {
  const map = new Map(allQuestions(track).map((q) => [q.id, q]));
  return ids.map((id) => map.get(id)).filter((q): q is Question => Boolean(q));
}

/** HashSet id soal gated (Try Out #2/#3 utbk/#4 cpns) — integritas remedial. */
export function gatedQuestionIds(track: string): Set<string> {
  const p = poolFor(track);
  const ids = [...p.tryout2, ...p.tryout3, ...(p.tryout4 ?? [])].map((q) => q.id);
  return new Set(ids);
}
