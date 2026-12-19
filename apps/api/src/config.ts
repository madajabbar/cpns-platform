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

/**
 * Irisan 3 migrasi Vercel+Neon (IOFI-20261219-14/12): semua alamat
 * publik berasal dari env, bukan hardcode domain baru di kode.
 * Default di bawah hanya fallback API lama (api.akusedang.online)
 * agar jalur fallback tidak berubah sebelum cutover dinyatakan aman.
 */
const LEGACY_CORS_ORIGINS = [
  "https://akusedang.online",
  "https://www.akusedang.online",
  "http://localhost:3000",
  "https://journeyofvidya.akusedang.online",
];

/** Origin CORS dari env CORS_ORIGINS (pisah koma); kosong = fallback lama. */
export function corsOrigins(env: NodeJS.ProcessEnv = process.env): string[] {
  const raw = env.CORS_ORIGINS?.trim();
  if (!raw) return [...LEGACY_CORS_ORIGINS];
  return raw
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);
}

/**
 * Base URL web untuk redirect sesudah login Google.
 * Urutan: env WEB_BASE_URL -> origin GOOGLE_REDIRECT_URI (bentuk
 * serverless satu domain: https://journeyofvidya.../api/auth/google/
 * callback, origin-nya adalah web itu sendiri). API lama WAJIB
 * mengisi WEB_BASE_URL karena redirect URI-nya di domain API.
 */
export function webBaseUrl(
  redirectUri?: string,
  env: NodeJS.ProcessEnv = process.env,
): string {
  const fromEnv = env.WEB_BASE_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (redirectUri) {
    try {
      return new URL(redirectUri).origin;
    } catch {
      /* jatuh ke error di bawah */
    }
  }
  throw new Error(
    "WEB_BASE_URL belum diatur dan origin GOOGLE_REDIRECT_URI tidak terbaca",
  );
}

/** True bila berjalan sebagai Vercel Function (atau ditandai eksplisit). */
export function isServerlessRuntime(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env.VERCEL === "1" || env.VIDYA_SERVERLESS === "1";
}

export type EphemeralStoreKind = "postgres" | "upstash" | "valkey";

/** Kredensial Upstash REST dari env (nama Upstash maupun Vercel KV). */
export function upstashRestEnv(
  env: NodeJS.ProcessEnv = process.env,
): { url: string; token: string } | null {
  const url = env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

/**
 * Pilihan backend ephemeral (state OAuth, kode sekali pakai,
 * rate-limit, lockout):
 * - EPHEMERAL_STORE eksplisit menang (postgres|upstash|valkey).
 * - auto: Upstash REST bila env-nya ada (tanpa koneksi TCP persisten,
 *   cocok serverless); serverless tanpa Upstash -> tabel Postgres TTL
 *   di Neon yang sama; di luar serverless -> Valkey lama (fallback
 *   API lama tidak berubah perilakunya).
 */
export function ephemeralStoreKind(
  env: NodeJS.ProcessEnv = process.env,
): EphemeralStoreKind {
  const explicit = env.EPHEMERAL_STORE?.trim().toLowerCase();
  if (explicit === "postgres" || explicit === "upstash" || explicit === "valkey") {
    return explicit;
  }
  if (explicit && explicit !== "auto") {
    throw new Error(
      `EPHEMERAL_STORE tidak dikenal: ${explicit} (pakai auto|postgres|upstash|valkey)`,
    );
  }
  if (upstashRestEnv(env)) return "upstash";
  if (isServerlessRuntime(env)) return "postgres";
  return "valkey";
}
