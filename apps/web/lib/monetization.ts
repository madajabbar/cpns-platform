// Konfigurasi monetisasi sisi klien (display). Nilai otoritatif/server
// ada di apps/api/src/config.ts — di sini var NEXT_PUBLIC_* untuk dipakai
// saat render di browser. Default aman: pembayaran NONAKTIF.
export const MONETIZATION = {
  paymentsEnabled: process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true",
  earlyBirdActive: process.env.NEXT_PUBLIC_EARLY_BIRD_ACTIVE === "true",
  premiumPriceDisplay: process.env.NEXT_PUBLIC_PREMIUM_PRICE ?? "Rp79.000",
  earlyBirdPriceDisplay:
    process.env.NEXT_PUBLIC_EARLY_BIRD_PRICE ?? "Rp49.000",
  rewardedAdHours: Number(process.env.NEXT_PUBLIC_REWARDED_AD_HOURS ?? 24),
  freeDrillDailyLimit: Number(process.env.NEXT_PUBLIC_FREE_DRILL_DAILY ?? 10),
  seasonEndDate: process.env.NEXT_PUBLIC_SEASON_END_DATE ?? "",
};

export function currentPriceDisplay(): string {
  return MONETIZATION.earlyBirdActive
    ? MONETIZATION.earlyBirdPriceDisplay
    : MONETIZATION.premiumPriceDisplay;
}
