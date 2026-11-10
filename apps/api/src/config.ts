/** Konfigurasi aplikasi dari env. */
export interface AppConfig {
  jwtSecret: string;
}

export function appConfig(): AppConfig {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET belum diatur di .env");
  }
  return { jwtSecret };
}

/**
 * Konfigurasi pembayaran — fail-closed.
 * Default PAYMENTS_ENABLED=false agar deploy aman sebelum kredensial
 * stakeholder siap. Ketika diaktifkan, kredensial Duitku + tanggal
 * akhir musim WAJIB ada; kalau tidak, API menolak start (pola yang
 * sama dengan JWT_SECRET).
 */
export interface PaymentConfig {
  enabled: boolean;
  merchantCode: string;
  apiKey: string;
  baseUrl: string;
  seasonEndDate: Date;
  premiumPrice: number;
  earlyBirdPrice: number;
  rewardedAdHours: number;
  apiPublicUrl: string;
}

const DUITKU_SANDBOX =
  "https://sandbox.duitku.com/webapi/api/merchant/v2/inquiry";
const DUITKU_PRODUCTION =
  "https://passport.duitku.com/webapi/api/merchant/v2/inquiry";

export function paymentConfig(): PaymentConfig {
  const enabled = process.env.PAYMENTS_ENABLED === "true";
  const premiumPrice = Number(process.env.PREMIUM_PRICE ?? 79000);
  const earlyBirdPrice = Number(
    process.env.PREMIUM_EARLY_BIRD_PRICE ?? 49000,
  );
  const rewardedAdHours = Number(process.env.REWARDED_AD_HOURS ?? 24);
  const apiPublicUrl = (
    process.env.API_PUBLIC_URL ??
    "http://localhost:3001"
  ).replace(/\/$/, "");

  if (!enabled) {
    return {
      enabled,
      merchantCode: "",
      apiKey: "",
      baseUrl: DUITKU_SANDBOX,
      seasonEndDate: new Date(),
      premiumPrice,
      earlyBirdPrice,
      rewardedAdHours,
      apiPublicUrl,
    };
  }

  const merchantCode = process.env.DUITKU_MERCHANT_CODE;
  const apiKey = process.env.DUITKU_API_KEY;
  if (!merchantCode || !apiKey) {
    throw new Error(
      "PAYMENTS_ENABLED=true tapi DUITKU_MERCHANT_CODE / DUITKU_API_KEY belum diatur di .env",
    );
  }

  const seasonRaw = process.env.SEASON_END_DATE;
  const seasonEndDate = seasonRaw ? new Date(seasonRaw) : new Date();
  if (!seasonRaw || Number.isNaN(seasonEndDate.getTime())) {
    throw new Error(
      "SEASON_END_DATE WAJIB diisi (YYYY-MM-DD) saat PAYMENTS_ENABLED=true",
    );
  }

  const production = process.env.DUITKU_ENV === "production";
  return {
    enabled,
    merchantCode,
    apiKey,
    baseUrl: production ? DUITKU_PRODUCTION : DUITKU_SANDBOX,
    seasonEndDate,
    premiumPrice,
    earlyBirdPrice,
    rewardedAdHours,
    apiPublicUrl,
  };
}
