// Konfigurasi iklan interstitial sisi klien. Default NONAKTIF.
// NEXT_PUBLIC_ADS_ENABLED=true + slot terisi => render unit AdSense asli
// (hanya saat production). Selain itu tampilkan placeholder "Simulasi Iklan".
export const ADS_CONFIG = {
  enabled: process.env.NEXT_PUBLIC_ADS_ENABLED === "true",
  slotFormasi: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FORMASI ?? "",
};

// Keputusan murni (diuji): interstitial tampil hanya bila fitur aktif DAN
// pemakai bukan premium (tamu & login non-premium dapat iklan; premium bebas).
export function shouldShowInterstitial(opts: { enabled: boolean; premium: boolean }): boolean {
  return opts.enabled && !opts.premium;
}
