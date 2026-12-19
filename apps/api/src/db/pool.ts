import { Pool, type PoolConfig } from "pg";

/**
 * Lapisan koneksi Postgres — siap Neon (irisan 2, IOFI-20261219-14/12).
 *
 * - Connection string HANYA dari env DATABASE_URL (runtime) — tidak ada
 *   kredensial di kode/repo. Di Neon pakai endpoint pooled (host
 *   "-pooler") untuk runtime serverless; migrasi memakai
 *   DATABASE_URL_UNPOOLED (direct) lewat CLI migrasi.
 * - Pool kecil (default max 5, bisa diatur PGPOOL_MAX 1..10): tiap
 *   instance Vercel Function membuka pool sendiri, jadi max besar
 *   cepat menghabiskan kuota koneksi Neon Free. Pooler Neon
 *   (PgBouncer) yang menampung banyak klien.
 * - SSL wajib untuk Neon: aktif bila host *.neon.tech atau sslmode
 *   require/verify-ca/verify-full di connection string; verifikasi
 *   sertifikat penuh (rejectUnauthorized). sslmode=disable dihormati
 *   untuk Postgres lokal rehearsal.
 * - Parameter channel_binding (bawaan string Neon untuk libpq) dibuang:
 *   node-postgres tidak mendukungnya dan bisa menggagalkan koneksi.
 */

const DEFAULT_POOL_MAX = 5;
const POOL_MAX_LIMIT = 10;

export function poolMaxFromEnv(
  raw: string | undefined,
  env: NodeJS.ProcessEnv = process.env,
): number {
  const n = Number(raw);
  if (!raw || !Number.isFinite(n) || n < 1) {
    // Serverless: tiap instance Vercel Function membuka pool sendiri ke
    // pooler Neon, jadi default lebih kecil (2) daripada server lama (5).
    return env.VERCEL === "1" || env.VIDYA_SERVERLESS === "1"
      ? 2
      : DEFAULT_POOL_MAX;
  }
  return Math.min(POOL_MAX_LIMIT, Math.floor(n));
}

/** Normalisasi connection string + tentukan kebutuhan SSL. */
export function normalizeConnectionString(raw: string): {
  connectionString: string;
  ssl: PoolConfig["ssl"];
} {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    // Bentuk non-URL (key=value libpq) diteruskan apa adanya tanpa SSL
    // paksa — perilaku lama untuk setup lokal/docker tidak berubah.
    return { connectionString: raw, ssl: undefined };
  }
  const sslmode = url.searchParams.get("sslmode")?.toLowerCase();
  url.searchParams.delete("channel_binding");
  url.searchParams.delete("sslmode");
  const isNeon = /(^|\.)neon\.tech$/i.test(url.hostname);
  const sslRequired =
    sslmode === "require" ||
    sslmode === "verify-ca" ||
    sslmode === "verify-full" ||
    (isNeon && sslmode !== "disable");
  return {
    connectionString: url.toString(),
    ssl: sslRequired ? { rejectUnauthorized: true } : undefined,
  };
}

export function buildPoolConfig(
  env: NodeJS.ProcessEnv = process.env,
  connectionStringOverride?: string,
): PoolConfig {
  const raw = connectionStringOverride ?? env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL tidak diatur");
  const { connectionString, ssl } = normalizeConnectionString(raw);
  return {
    connectionString,
    ssl,
    max: poolMaxFromEnv(env.PGPOOL_MAX, env),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    // Izinkan proses keluar saat pool idle (CLI migrasi & serverless);
    // server HTTP Nest tetap menahan event loop selama API hidup.
    allowExitOnIdle: true,
  };
}

export function createPool(
  env: NodeJS.ProcessEnv = process.env,
  connectionStringOverride?: string,
): Pool {
  return new Pool(buildPoolConfig(env, connectionStringOverride));
}
