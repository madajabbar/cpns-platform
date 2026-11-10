import type { BattleResult, Mode, Question, ResultSubtes, Subtes } from "./types";
import { chosenScore } from "./questions";
import { subtesFor, TRACK_CONFIG } from "./trackconfig";
import {
  ambangFor,
  counterAttackDamage,
  damageToEnemy,
  levelFromXp,
  tkpDamage,
  utbkScaled,
  xpForResult,
} from "./math";
import { DEFAULT_TRACK } from "./tracks";

export {
  PLAYER_HP,
  COMBO_MAX_BONUS,
  XP_PER_CORRECT,
  XP_BOSS_CLEAR,
  comboMultiplier,
  damageToEnemy,
  tkpDamage,
  counterAttackDamage,
  xpForResult,
  levelFromXp,
} from "./math";

export const SKILLS = {
  petunjuk: 3,
  perisai: 2,
  elixir: 1,
} as const;

export type SkillName = keyof typeof SKILLS;

// Normalisasi mode pertempuran dari parameter URL. Try out adalah alias publik
// untuk mode bos (Try Out resmi — 110 soal + timer); mode tak dikenal jatuh
// ke drill (fallback histori).
export function normalizeBattleMode(raw: string | undefined): Mode {
  if (raw === "tryout") return "boss";
  if (raw === "drill" || raw === "boss" || raw === "remedial") return raw;
  return "drill";
}

// ==== Aggregate hasil ====
export interface AnsweredEntry {
  q: Question;
  chosen: string;
  correct: boolean;
  // Nilai dari POST /battle/check (sumber kebenaran server). Absen pada
  // sesi lama — fallback ke perhitungan lokal di buildResult.
  skor?: number;
  kunci_jawaban?: string;
  pembahasan?: string;
}

export function buildResult(
  mode: Mode,
  questions: Question[],
  answered: AnsweredEntry[],
  tryoutId?: number,
  track: string = DEFAULT_TRACK,
): BattleResult {
  const map = new Map(answered.map((a) => [a.q.id, a]));
  const totalBenar = answered.filter((a) => a.correct).length;
  const totalSalah = answered.length - totalBenar;
  const scaled = TRACK_CONFIG[track]?.scoring === "scaled";
  const order = subtesFor(track);

  const subtes: ResultSubtes[] = order.map((st) => {
    const subQs = questions.filter((q) => q.subtes === st);
    let benar = 0;
    let salah = 0;
    let skor = 0;
    for (const q of subQs) {
      const a = map.get(q.id);
      if (!a) continue;
      if (a.correct) {
        benar++;
        // skor TKP dari check (server); fallback untuk sesi lama.
        skor += st === "TKP" ? (a.skor ?? chosenScore(q, a.chosen)) : 5;
      } else {
        salah++;
        if (st === "TKP") skor += a.skor ?? chosenScore(q, a.chosen);
      }
    }
    const answeredCount = benar + salah;
    // utbk: skor skala estimasi 200-800 (bukan skor resmi IRT); lolos =
    // menuntaskan seluruh soal subtes (simulasi selesai).
    const lolos = scaled
      ? subQs.length > 0 && answeredCount === subQs.length
      : skor >= ambangFor(st);
    return {
      subtes: st,
      benar,
      salah,
      skor: scaled ? utbkScaled(subQs.length ? benar / subQs.length : 0) : skor,
      lolos,
    };
  });

  const bossCleared = mode === "boss" && subtes.every((s) => s.lolos);
  const xp = xpForResult(totalBenar, bossCleared);

  return {
    mode,
    track,
    questions,
    answered,
    subtes,
    totalBenar,
    totalSalah,
    xp,
    bossCleared,
    tryoutId,
  };
}
