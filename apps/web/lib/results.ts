import { levelFromXp } from "./math";
import type { BattleResult } from "./types";

/** Menang = drill/remedial tuntas, atau bos berhasil ditaklukkan. */
export function isVictory(r: Pick<BattleResult, "mode" | "bossCleared">): boolean {
  return r.mode !== "boss" || r.bossCleared;
}

/** Apakah penambahan XP menaikkan level? */
export function didLevelUp(prevXp: number, gainedXp: number): boolean {
  return levelFromXp(prevXp + gainedXp) > levelFromXp(prevXp);
}
