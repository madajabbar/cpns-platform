// Konfigurasi monetisasi sisi klien (display). Nilai otoritatif/server
// ada di apps/api/src/config.ts — di sini var NEXT_PUBLIC_* untuk dipakai
// saat render di browser. Default aman: pembayaran NONAKTIF.
// Harga tunggal: Rp29.000/musim untuk semua dunia (CPNS + UTBK).
export const MONETIZATION = {
  paymentsEnabled: process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true",
  premiumPriceDisplay: process.env.NEXT_PUBLIC_PREMIUM_PRICE ?? "Rp29.000",
  freeSessionsDaily: Number(process.env.NEXT_PUBLIC_FREE_SESSIONS_DAILY ?? 3),
  seasonEndDate: process.env.NEXT_PUBLIC_SEASON_END_DATE ?? "",
};

export function currentPriceDisplay(): string {
  return MONETIZATION.premiumPriceDisplay;
}
