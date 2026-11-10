import seed from "../data/seed_questions_v1.json";
import tryout from "../data/tryout_01.json";
import drillPool from "../data/drill_pool.json";
import tryout2 from "../data/tryout_02.json";
import type { Question, Subtes } from "./types";
import { DEFAULT_TRACK } from "./tracks";

const SEED = seed as Question[];
const TRYOUT = tryout as Question[];
const DRILL = drillPool as Question[];
const TRYOUT2 = tryout2 as Question[];

// Seluruh pool di modul ini milik track aktif (cpns) — muat eksplisit dari
// registry bersama. Output/bentuk data tidak berubah.
const ACTIVE_TRACK = DEFAULT_TRACK;

export type TryoutId = 1 | 2;

export const SUBTES_ORDER: Subtes[] = ["TWK", "TIU", "TKP"];

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Drill: 10 soal acak dari pool drill (content/drill_*).
export function drillQuestions(subtes: Subtes): Question[] {
  return shuffle(DRILL.filter((q) => q.subtes === subtes)).slice(0, 10);
}

function ordered(qs: Question[]): Question[] {
  return SUBTES_ORDER.flatMap((st) => qs.filter((q) => q.subtes === st));
}

// Bos Try Out: 110 soal urut TWK -> TIU -> TKP.
export function bossQuestions(tryoutId: TryoutId = 1): Question[] {
  return ordered(tryoutId === 2 ? TRYOUT2 : TRYOUT);
}

export function questionsByIds(ids: string[]): Question[] {
  const all = [...SEED, ...TRYOUT, ...DRILL, ...TRYOUT2];
  const map = new Map(all.map((q) => [q.id, q]));
  return ids.map((id) => map.get(id)!).filter(Boolean);
}

export function allQuestions(): Question[] {
  return [...SEED, ...TRYOUT, ...DRILL];
}

export function isCorrect(q: Question, chosen: string): boolean {
  return chosen === q.kunci_jawaban;
}

// bobot HP soal sudah ada di field q.hp (10/20/35).
export function counterDamage(q: Question): number {
  return q.hp >= 35 ? 15 : q.hp >= 20 ? 10 : 5;
}

export function chosenScore(q: Question, chosen: string): number {
  const opt = q.opsi.find((o) => o.kunci === chosen);
  return opt ? opt.skor : 0;
}
