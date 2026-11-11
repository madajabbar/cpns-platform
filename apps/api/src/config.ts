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
  apiPublicUrl: string;
}

const DUITKU_SANDBOX =
  "https://sandbox.duitku.com/webapi/api/merchant/v2/inquiry";
const DUITKU_PRODUCTION =
  "https://passport.duitku.com/webapi/api/merchant/v2/inquiry";

export function paymentConfig(): PaymentConfig {
  const enabled = process.env.PAYMENTS_ENABLED === "true";
  const premiumPrice = Number(process.env.PREMIUM_PRICE ?? 29000);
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
    apiPublicUrl,
  };
}

/**
 * Konfigurasi Google SSO — fail-closed, dormant.
 * Default NONAKTIF. Saat GOOGLE_SSO_ENABLED=true, kredensial WAJIB ada
 * (pola sama dengan JWT_SECRET); bila tidak, API menolak start.
 * Endpoint Google menjawab 404 ketika nonaktif.
 */
export interface GoogleSsoConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export function googleSsoConfig(): GoogleSsoConfig | null {
  if (process.env.GOOGLE_SSO_ENABLED !== "true") return null;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "GOOGLE_SSO_ENABLED=true tapi GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI belum diatur di .env",
    );
  }
  return { clientId, clientSecret, redirectUri };
}

/**
 * Konfigurasi Cloudflare Turnstile — fail-closed, dormant.
 * Default NONAKTIF (perilaku persis seperti sekarang). Saat
 * TURNSTILE_ENABLED=true, TURNSTILE_SECRET_KEY WAJIB ada; bila tidak,
 * API menolak start (pola sama dengan JWT_SECRET).
 */
export interface TurnstileConfig {
  enabled: boolean;
  secretKey: string;
}

export function turnstileConfig(): TurnstileConfig {
  const enabled = process.env.TURNSTILE_ENABLED === "true";
  if (!enabled) {
    return { enabled, secretKey: "" };
  }
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "TURNSTILE_ENABLED=true tapi TURNSTILE_SECRET_KEY belum diatur di .env",
    );
  }
  return { enabled, secretKey };
}
