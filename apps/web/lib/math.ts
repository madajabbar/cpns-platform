// Fungsi matematika murni (tanpa dependensi data JSON) untuk battle.
// Dipakai engine & diuji unit.

export const PLAYER_HP = 100;
export const COMBO_MAX_BONUS = 0.5; // maks +50%
export const XP_PER_CORRECT = 10;
export const XP_BOSS_CLEAR = 50;
export const AMBANG_TWK = 65;
export const AMBANG_TIU = 80;
export const AMBANG_TKP = 166;

// Kombo berturut-turut: +10% per tingkat, maks +50%.
// benar ke-1 = 1.0x, ke-2 = 1.1x, ... ke-6+ = 1.5x.
export function comboMultiplier(consecutiveCorrect: number): number {
  const n = Math.max(1, consecutiveCorrect);
  const bonus = Math.min(0.1 * (n - 1), COMBO_MAX_BONUS);
  return 1 + bonus;
}

// Damage ke musuh saat benar (TWK/TIU): bobot HP x kombo.
export function damageToEnemy(
  hp: number,
  consecutiveCorrect: number,
): number {
  return Math.round(hp * comboMultiplier(consecutiveCorrect));
}

// Damage TKP saat benar: skor opsi x4 (maks 20).
export function tkpDamage(chosenScoreValue: number): number {
  return Math.min(chosenScoreValue * 4, 20);
}

// Serangan balik musuh saat salah.
export function counterAttackDamage(
  hp: number,
  subtes: string,
  correct: boolean,
  chosenScoreValue: number,
): number {
  if (correct) return 0;
  if (subtes === "TKP") {
    return chosenScoreValue <= 2 ? 8 : 0; // hanya jika skor <= 2
  }
  return hp >= 35 ? 15 : hp >= 20 ? 10 : 5;
}

export function xpForResult(totalBenar: number, bossCleared: boolean): number {
  return totalBenar * XP_PER_CORRECT + (bossCleared ? XP_BOSS_CLEAR : 0);
}

export function levelFromXp(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

export function xpInLevel(xp: number): number {
  return xp % 100;
}

export function ambangFor(subtes: string): number {
  if (subtes === "TWK") return AMBANG_TWK;
  if (subtes === "TIU") return AMBANG_TIU;
  return AMBANG_TKP;
}

// Skor skala estimasi UTBK (200-800) dari persentase benar per subtes.
// Bukan skor resmi — UTBK resmi memakai IRT. Label "skor latihan (estimasi)".
export function utbkScaled(percentCorrect: number): number {
  const p = Math.max(0, Math.min(1, percentCorrect));
  return Math.round(200 + p * 600);
}
