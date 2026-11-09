import seed from "../data/seed_questions_v1.json";
import tryout from "../data/tryout_01.json";
import type { Question, Subtes } from "./types";

const SEED = seed as Question[];
const TRYOUT = tryout as Question[];

export const SUBTES_ORDER: Subtes[] = ["TWK", "TIU", "TKP"];

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Drill: 10 soal acak dari gabungan tryout_01 + seed subtes tsb.
export function drillQuestions(subtes: Subtes): Question[] {
  const pool = [
    ...TRYOUT.filter((q) => q.subtes === subtes),
    ...SEED.filter((q) => q.subtes === subtes),
  ];
  return shuffle(pool).slice(0, 10);
}

// Bos Try Out #1: 110 soal urut TWK -> TIU -> TKP dari tryout_01.
export function bossQuestions(): Question[] {
  return SUBTES_ORDER.flatMap((st) => TRYOUT.filter((q) => q.subtes === st));
}

export function questionsByIds(ids: string[]): Question[] {
  const all = [...SEED, ...TRYOUT];
  const map = new Map(all.map((q) => [q.id, q]));
  return ids.map((id) => map.get(id)!).filter(Boolean);
}

export function allQuestions(): Question[] {
  return [...SEED, ...TRYOUT];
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
