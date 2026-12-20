/**
 * Daftar migrasi skema — sumber kebenaran tunggal DDL Vidya.
 *
 * Irisan 2 migrasi Vercel+Neon (IOFI-20261219-14/12): DDL yang dulu
 * tertanam di DbService.runMigrations() diekstrak ke sini TANPA diubah
 * isinya, agar bisa dijalankan sekali jalan oleh runner
 * (src/db/migrate.ts) di Neon maupun Postgres lokal, dan tercatat di
 * tabel schema_migrations.
 *
 * Aturan menambah migrasi:
 * - id baru berurutan ("0002_..."), JANGAN mengubah migrasi yang sudah
 *   pernah jalan di database mana pun.
 * - SQL harus idempoten sebisa mungkin (IF NOT EXISTS) dan tidak boleh
 *   berisi DELETE/TRUNCATE/DROP TABLE atas data produksi.
 * - Migrasi jalan dalam satu transaksi di bawah advisory lock.
 */
export interface Migration {
  id: string;
  sql: string;
}

export const MIGRATIONS: readonly Migration[] = [
  {
    id: "0001_skema_awal",
    // DDL persis seperti yang selama ini jalan saat startup API
    // (8 tabel: users, user_progress, tracker_entries, leaderboard,
    // payment_orders, user_entitlements, user_quota,
    // payment_callback_log) — idempoten, aman di database kosong
    // maupun database produksi yang skemanya sudah terbentuk.
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        nama TEXT,
        jenjang TEXT,
        prodi_id TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS user_progress (
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        track TEXT NOT NULL DEFAULT 'cpns',
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, track)
      );
      CREATE TABLE IF NOT EXISTS tracker_entries (
        id TEXT NOT NULL,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        formasi_id TEXT NOT NULL,
        status TEXT NOT NULL,
        snapshot JSONB NOT NULL,
        saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, id)
      );
      CREATE INDEX IF NOT EXISTS idx_tracker_user_saved
        ON tracker_entries(user_id, saved_at);
      CREATE TABLE IF NOT EXISTS leaderboard (
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        track TEXT NOT NULL DEFAULT 'cpns',
        nama TEXT,
        xp INTEGER NOT NULL DEFAULT 0,
        level INTEGER NOT NULL DEFAULT 1,
        boss_score INTEGER NOT NULL DEFAULT 0,
        visible BOOLEAN NOT NULL DEFAULT true,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, track)
      );
      CREATE INDEX IF NOT EXISTS idx_leaderboard_xp
        ON leaderboard(xp DESC);

      CREATE TABLE IF NOT EXISTS payment_orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        merchant_order_id TEXT NOT NULL UNIQUE,
        jumlah INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        channel TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_payment_orders_user
        ON payment_orders(user_id);

      CREATE TABLE IF NOT EXISTS user_entitlements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        jenis TEXT NOT NULL,
        sumber TEXT NOT NULL,
        aktif_dari TIMESTAMPTZ NOT NULL,
        aktif_sampai TIMESTAMPTZ NOT NULL,
        referensi TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_entitlements_user
        ON user_entitlements(user_id);

      -- Kuota harian battle — dicatat SERVER-side tiap kali sesi battle
      -- dilayani (free: 3 sesi/hari/track; premium: tanpa batas). Sengaja
      -- TERPISAH dari blob progres (yang ditulis klien) agar tidak bisa
      -- direset lewat PUT /me/progress. Kunci (user, track, day).
      -- drill_used = penghitung lama (per-soal) — TIDAK lagi dipakai; kolom
      -- baru sessions_used/sessions_bonus (per-sesi) menggantikannya.
      CREATE TABLE IF NOT EXISTS user_quota (
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        track TEXT NOT NULL DEFAULT 'cpns',
        day TEXT NOT NULL,
        drill_used INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (user_id, track, day)
      );

      CREATE TABLE IF NOT EXISTS payment_callback_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        merchant_order_id TEXT,
        verified BOOLEAN NOT NULL,
        payload JSONB NOT NULL,
        received_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      -- Google SSO: akun Google-only tanpa password + tautan google_sub unik.
      ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub TEXT;
      ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub
        ON users(google_sub);

      -- G1 Dunia/Track: progres & leaderboard menjadi per (user, track).
      -- Baris lama otomatis menjadi track 'cpns' (DEFAULT 'cpns').
      -- DROP+ADD PRIMARY KEY idempoten untuk tabel lama yang masih PK user_id.
      ALTER TABLE user_progress ADD COLUMN IF NOT EXISTS track TEXT NOT NULL DEFAULT 'cpns';
      ALTER TABLE user_progress DROP CONSTRAINT IF EXISTS user_progress_pkey;
      ALTER TABLE user_progress ADD PRIMARY KEY (user_id, track);
      ALTER TABLE leaderboard ADD COLUMN IF NOT EXISTS track TEXT NOT NULL DEFAULT 'cpns';
      ALTER TABLE leaderboard DROP CONSTRAINT IF EXISTS leaderboard_pkey;
      ALTER TABLE leaderboard ADD PRIMARY KEY (user_id, track);
      CREATE INDEX IF NOT EXISTS idx_leaderboard_track_xp
        ON leaderboard(track, xp DESC);

      -- Kuota sesi battle (free: 3/hari/track) — kolom baru, TIDAK saling
      -- memengaruhi drill_used lama. sessions_used = sesi yang telah dilayani;
      -- sessions_bonus = kredit +1 sesi dari iklan (server-side).
      ALTER TABLE user_quota ADD COLUMN IF NOT EXISTS sessions_used INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE user_quota ADD COLUMN IF NOT EXISTS sessions_bonus INTEGER NOT NULL DEFAULT 0;
    `,
  },
  {
    id: "0002_ephemeral_kv",
    // Irisan 3: pengganti Valkey di jalur serverless. State OAuth,
    // kode login sekali pakai, rate-limit, dan lockout hidup sebagai
    // baris ber-TTL di Postgres (Neon) yang sama; kedaluwarsa dinilai
    // dari expires_at. Tabel baru, tanpa menyentuh data lama.
    sql: `
      CREATE TABLE IF NOT EXISTS ephemeral_kv (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_ephemeral_kv_expires
        ON ephemeral_kv(expires_at);
    `,
  },
  {
    id: "0003_feedback",
    // IOFI-20261220-05: masukan pengguna (saran/bug/soal/lainnya).
    // Tabel BARU saja, CREATE TABLE IF NOT EXISTS — tidak mengubah
    // atau menghapus data produksi yang ada. user_id nullable:
    // masukan tanpa login tetap diterima.
    sql: `
      CREATE TABLE IF NOT EXISTS feedback (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        kategori TEXT NOT NULL CHECK (kategori IN ('saran','bug','soal','lainnya')),
        pesan TEXT NOT NULL,
        kontak TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_feedback_created
        ON feedback(created_at DESC);
    `,
  },
];
