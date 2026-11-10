import seed from "../data/seed_questions_v1.json";
import tryout from "../data/tryout_01.json";
import drillPool from "../data/drill_pool.json";
import tryout2 from "../data/tryout_02.json";
import utbkDrill from "../data/utbk_drill_pool.json";
import utbkTryout from "../data/utbk_tryout_01.json";
import type { Question, Subtes } from "./types";
import { DEFAULT_TRACK } from "./tracks";
import { subtesFor } from "./trackconfig";

const SEED = seed as Question[];
const TRYOUT = tryout as Question[];
const DRILL = drillPool as Question[];
const TRYOUT2 = tryout2 as Question[];
const UTBK_DRILL = utbkDrill as Question[];
const UTBK_TRYOUT = utbkTryout as Question[];

export type TryoutId = 1 | 2;

// Muat pool soal per track — bundel diproduksi scripts/build_konten.py.
function poolFor(track: string): { drill: Question[]; tryout1: Question[]; tryout2: Question[] } {
  if (track === "utbk") {
    return { drill: UTBK_DRILL, tryout1: UTBK_TRYOUT, tryout2: [] };
  }
  return { drill: DRILL, tryout1: TRYOUT, tryout2: TRYOUT2 };
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Drill: 10 soal acak dari pool drill track tsb, filter subtes.
export function drillQuestions(subtes: Subtes, track: string = DEFAULT_TRACK): Question[] {
  return shuffle(poolFor(track).drill.filter((q) => q.subtes === subtes)).slice(0, 10);
}

function ordered(qs: Question[], track: string): Question[] {
  const order = subtesFor(track);
  return order.flatMap((st) => qs.filter((q) => q.subtes === st));
}

// Bos: urut subtes resmi track (cpns TWK->TIU->TKP; utbk 7 subtes resmi).
export function bossQuestions(track: string = DEFAULT_TRACK, tryoutId: TryoutId = 1): Question[] {
  const pool = poolFor(track);
  if (track === "utbk") return ordered(pool.tryout1, track);
  return ordered(tryoutId === 2 ? pool.tryout2 : pool.tryout1, track);
}

export function questionsByIds(ids: string[], track: string = DEFAULT_TRACK): Question[] {
  const pool = poolFor(track);
  const all = [...pool.drill, ...pool.tryout1, ...pool.tryout2];
  const map = new Map(all.map((q) => [q.id, q]));
  return ids.map((id) => map.get(id)!).filter(Boolean);
}

export function allQuestions(track: string = DEFAULT_TRACK): Question[] {
  const pool = poolFor(track);
  return [...pool.drill, ...pool.tryout1, ...pool.tryout2];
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
