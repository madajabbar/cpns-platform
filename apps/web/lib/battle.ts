import type { BattleResult, Mode, Question, ResultSubtes, Subtes } from "./types";
import { chosenScore, isCorrect } from "./questions";
import {
  ambangFor,
  counterAttackDamage,
  damageToEnemy,
  levelFromXp,
  tkpDamage,
  xpForResult,
} from "./math";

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

// ==== Aggregate hasil ====
export interface AnsweredEntry {
  q: Question;
  chosen: string;
  correct: boolean;
}

export function buildResult(
  mode: Mode,
  questions: Question[],
  answered: AnsweredEntry[],
  tryoutId?: number,
): BattleResult {
  const map = new Map(answered.map((a) => [a.q.id, a]));
  const totalBenar = answered.filter((a) => a.correct).length;
  const totalSalah = answered.length - totalBenar;

  const subtes: ResultSubtes[] = (["TWK", "TIU", "TKP"] as Subtes[]).map(
    (st) => {
      const subQs = questions.filter((q) => q.subtes === st);
      let benar = 0;
      let salah = 0;
      let skor = 0;
      for (const q of subQs) {
        const a = map.get(q.id);
        if (!a) continue;
        if (a.correct) {
          benar++;
          skor += st === "TKP" ? chosenScore(q, a.chosen) : 5;
        } else {
          salah++;
          if (st === "TKP") skor += chosenScore(q, a.chosen);
        }
      }
      return {
        subtes: st,
        benar,
        salah,
        skor,
        lolos: skor >= ambangFor(st),
      };
    },
  );

  const bossCleared = mode === "boss" && subtes.every((s) => s.lolos);
  const xp = xpForResult(totalBenar, bossCleared);

  return {
    mode,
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
