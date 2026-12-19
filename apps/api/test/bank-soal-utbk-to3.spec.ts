/**
 * Invarian khusus Try Out UTBK #3 (batch2 2d): 155 soal baru orisinal,
 * komposisi per subtes sama dengan Try Out UTBK #1/#2, id T3-*, hp=10,
 * opsi A-E urut skor kunci 5/lainnya 0, kunci seimbang per subtes,
 * topik dari taksonomi lama, dan nol pertanyaan identik terhadap bank
 * lama yang terlayani maupun antar soal baru.
 */
import * as fs from "fs";
import * as path from "path";

interface Opsi { kunci: string; teks: string; skor: number }
interface Soal {
  id: string; subtes: string; topik: string; kesulitan: string; hp: number;
  pertanyaan: string; opsi: Opsi[]; kunci_jawaban: string; pembahasan: string;
}

const ROOT = path.join(__dirname, "..", "..", "..");
const Q_DIR = path.join(ROOT, "shared", "questions");
const EXPECTED: Record<string, number> = {
  PU: 30, PPU: 20, PBM: 20, PK: 15, LBI: 30, LBIng: 20, PM: 20,
};
const ORDER = Object.keys(EXPECTED);

function load(file: string): Soal[] {
  return JSON.parse(fs.readFileSync(file, "utf8")) as Soal[];
}

const to3 = load(path.join(Q_DIR, "utbk_tryout_03.json"));
const oldSets = [
  "drill_pool.json", "tryout_01.json", "tryout_02.json", "tryout_03.json",
  "utbk_drill_pool.json", "utbk_tryout_01.json", "utbk_tryout_02.json",
];
const old: Soal[] = oldSets.flatMap((f) => load(path.join(Q_DIR, f)));

// Taksonomi topik lama UTBK dari sumber content TO#1/#2 + drill.
const taxonomy = new Map<string, Set<string>>();
for (const name of fs.readdirSync(path.join(ROOT, "content", "utbk"))) {
  if (!name.endsWith(".json") || name === "spec.json" || name.startsWith("to3_")) continue;
  for (const q of load(path.join(ROOT, "content", "utbk", name))) {
    if (!taxonomy.has(q.subtes)) taxonomy.set(q.subtes, new Set());
    taxonomy.get(q.subtes)!.add(q.topik);
  }
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const stemKey = (q: Soal) => norm(q.pertanyaan);
const fullKey = (q: Soal) =>
  norm(q.pertanyaan) + "||" + q.opsi.map((o) => norm(o.teks)).sort().join("|");

describe("Try Out UTBK #3 — invarian", () => {
  it("155 soal dengan komposisi per subtes sama seperti TO UTBK #1/#2", () => {
    expect(to3.length).toBe(155);
    for (const subtes of ORDER) {
      expect(to3.filter((q) => q.subtes === subtes).length).toBe(EXPECTED[subtes]);
    }
    // Urutan bundel mengikuti urutan subtes resmi.
    const seen = [...new Set(to3.map((q) => q.subtes))];
    expect(seen).toEqual(ORDER);
  });

  it("sumber content to3_* sama persis dengan bundel shared", () => {
    const fromContent = ORDER.flatMap((s) =>
      load(path.join(ROOT, "content", "utbk", `to3_${s}.json`)),
    );
    expect(fromContent).toEqual(to3);
  });

  it("id pola T3-* unik global terhadap bank lama", () => {
    const oldIds = new Set(old.map((q) => q.id));
    const ids = to3.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of to3) {
      expect(q.id).toMatch(/^T3-(PU|PPU|PBM|PK|LBI|LBIng|PM)\d{2}$/);
      expect(oldIds.has(q.id)).toBe(false);
    }
  });

  it("skema: hp=10, opsi A-E urut, skor kunci 5 lainnya 0, pembahasan ada", () => {
    const rusak: string[] = [];
    for (const q of to3) {
      if (q.hp !== 10) rusak.push(`${q.id} hp=${q.hp}`);
      if (!["mudah", "sedang", "sulit"].includes(q.kesulitan)) rusak.push(`${q.id} kesulitan`);
      if (!taxonomy.get(q.subtes)?.has(q.topik)) rusak.push(`${q.id} topik '${q.topik}'`);
      if (!q.pertanyaan.trim() || !q.pembahasan.trim()) rusak.push(`${q.id} teks kosong`);
      if (q.opsi.map((o) => o.kunci).join("") !== "ABCDE") rusak.push(`${q.id} opsi tidak urut A-E`);
      if (new Set(q.opsi.map((o) => norm(o.teks))).size !== 5) rusak.push(`${q.id} opsi duplikat`);
      const skor = q.opsi.map((o) => o.skor).sort((a, b) => a - b).join(",");
      if (skor !== "0,0,0,0,5") rusak.push(`${q.id} skor [${skor}]`);
      const lima = q.opsi.filter((o) => o.skor === 5).map((o) => o.kunci);
      if (lima.length !== 1 || lima[0] !== q.kunci_jawaban) rusak.push(`${q.id} kunci != skor 5`);
    }
    expect(rusak).toEqual([]);
  });

  it("distribusi kunci seimbang per subtes (total 31 per huruf)", () => {
    for (const subtes of ORDER) {
      const dist: Record<string, number> = {};
      for (const q of to3.filter((x) => x.subtes === subtes)) {
        dist[q.kunci_jawaban] = (dist[q.kunci_jawaban] ?? 0) + 1;
      }
      expect(Object.values(dist).sort()).toEqual(
        Array(5).fill(EXPECTED[subtes] / 5),
      );
    }
    const total: Record<string, number> = {};
    for (const q of to3) total[q.kunci_jawaban] = (total[q.kunci_jawaban] ?? 0) + 1;
    expect(total).toEqual({ A: 31, B: 31, C: 31, D: 31, E: 31 });
  });

  it("nol pertanyaan identik terhadap bank lama dan antar soal baru", () => {
    for (const keyFn of [stemKey, fullKey]) {
      const seen = new Map(old.map((q) => [keyFn(q), q.id]));
      const duplikat: string[] = [];
      for (const q of to3) {
        const prev = seen.get(keyFn(q));
        if (prev) duplikat.push(`${q.id} identik dengan ${prev}`);
        seen.set(keyFn(q), q.id);
      }
      expect(duplikat).toEqual([]);
    }
  });
});

