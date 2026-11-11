import { Injectable } from "@nestjs/common";
import { Pool } from "pg";

export interface UserRow {
  id: string;
  email: string;
  password_hash: string | null;
  google_sub: string | null;
  nama: string | null;
  jenjang: string | null;
  prodi_id: string | null;
  created_at: Date;
}

export interface ProgressRow {
  user_id: string;
  track: string;
  data: unknown;
  updated_at: Date;
}

export interface TrackerRow {
  id: string;
  user_id: string;
  formasi_id: string;
  status: string;
  snapshot: unknown;
  saved_at: Date;
}

export interface NewTracker {
  id: string;
  userId: string;
  formasiId: string;
  status: string;
  snapshot: unknown;
}

export interface LeaderboardRow {
  user_id: string;
  track: string;
  nama: string | null;
  xp: number;
  level: number;
  boss_score: number;
  visible: boolean;
  updated_at: Date;
}

export interface NewLeaderboard {
  userId: string;
  track: string;
  nama: string | null;
  xp: number;
  level: number;
  bossScore: number;
}

export interface PaymentOrderRow {
  id: string;
  user_id: string;
  merchant_order_id: string;
  jumlah: number;
  status: string;
  channel: string | null;
  created_at: Date;
}

export interface EntitlementRow {
  id: string;
  user_id: string;
  jenis: string;
  sumber: string;
  aktif_dari: Date;
  aktif_sampai: Date;
  referensi: string | null;
  created_at: Date;
}

export interface NewEntitlement {
  userId: string;
  jenis: string;
  sumber: string;
  aktifDari: Date;
  aktifSampai: Date;
  referensi?: string | null;
}

/**
 * Kunci hari menurut Asia/Jakarta (UTC+7 tetap, tanpa DST). Dipakai untuk
 * kuota sesi agar pergantian hari konsisten di seluruh server.
 */
export function jakartaDayKey(d: Date = new Date()): string {
  const j = new Date(d.getTime() + 7 * 3_600_000);
  return `${j.getUTCFullYear()}-${String(j.getUTCMonth() + 1).padStart(2, "0")}-${String(
    j.getUTCDate(),
  ).padStart(2, "0")}`;
}

/**
 * DbService — satu-satunya titik akses DB (pg Pool).
 * Dibuat injectable agar test bisa mengganti dengan fake tanpa DB sungguhan.
 */
@Injectable()
export class DbService {
  private pool: Pool;

  constructor() {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL tidak diatur");
    this.pool = new Pool({ connectionString: url });
  }

  /** Jalankan SQL migrasi idempoten. */
  async runMigrations(): Promise<void> {
    const sql = `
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
    `;
    await this.pool.query(sql);
  }

  async userByEmail(email: string): Promise<UserRow | undefined> {
    const r = await this.pool.query<UserRow>(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );
    return r.rows[0];
  }

  async userById(id: string): Promise<UserRow | undefined> {
    const r = await this.pool.query<UserRow>(
      "SELECT * FROM users WHERE id = $1",
      [id],
    );
    return r.rows[0];
  }

  async userByGoogleSub(sub: string): Promise<UserRow | undefined> {
    const r = await this.pool.query<UserRow>(
      "SELECT * FROM users WHERE google_sub = $1",
      [sub],
    );
    return r.rows[0];
  }

  async updateUserNama(id: string, nama: string): Promise<UserRow | undefined> {
    const r = await this.pool.query<UserRow>(
      "UPDATE users SET nama = $2 WHERE id = $1 RETURNING *",
      [id, nama],
    );
    return r.rows[0];
  }

  async linkGoogleSub(id: string, sub: string): Promise<UserRow | undefined> {
    const r = await this.pool.query<UserRow>(
      "UPDATE users SET google_sub = $2 WHERE id = $1 RETURNING *",
      [id, sub],
    );
    return r.rows[0];
  }

  async createUser(u: {
    email: string;
    passwordHash: string | null;
    nama?: string;
    jenjang?: string;
    prodiId?: string;
    googleSub?: string;
  }): Promise<UserRow> {
    const r = await this.pool.query<UserRow>(
      `INSERT INTO users (email, password_hash, nama, jenjang, prodi_id, google_sub)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        u.email,
        u.passwordHash,
        u.nama ?? null,
        u.jenjang ?? null,
        u.prodiId ?? null,
        u.googleSub ?? null,
      ],
    );
    return r.rows[0];
  }

  async progressByUserId(
    userId: string,
    track: string,
  ): Promise<ProgressRow | undefined> {
    const r = await this.pool.query<ProgressRow>(
      "SELECT * FROM user_progress WHERE user_id = $1 AND track = $2",
      [userId, track],
    );
    return r.rows[0];
  }

  /** Semua blob progres milik seorang user (lintas track) — dipakai rantai nama akun. */
  async progressRowsByUserId(userId: string): Promise<Array<{ track: string; data: unknown }>> {
    const r = await this.pool.query<{ track: string; data: unknown }>(
      "SELECT track, data FROM user_progress WHERE user_id = $1",
      [userId],
    );
    return r.rows;
  }

  async upsertProgress(
    userId: string,
    track: string,
    data: unknown,
  ): Promise<ProgressRow> {
    const r = await this.pool.query<ProgressRow>(
      `INSERT INTO user_progress (user_id, track, data) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, track) DO UPDATE
         SET data = EXCLUDED.data, updated_at = now()
       RETURNING *`,
      [userId, track, JSON.stringify(data)],
    );
    return r.rows[0];
  }

  async trackerList(userId: string): Promise<TrackerRow[]> {
    const r = await this.pool.query<TrackerRow>(
      "SELECT * FROM tracker_entries WHERE user_id = $1 ORDER BY saved_at ASC",
      [userId],
    );
    return r.rows;
  }

  async trackerById(userId: string, id: string): Promise<TrackerRow | undefined> {
    const r = await this.pool.query<TrackerRow>(
      "SELECT * FROM tracker_entries WHERE user_id = $1 AND id = $2",
      [userId, id],
    );
    return r.rows[0];
  }

  async trackerCount(userId: string): Promise<number> {
    const r = await this.pool.query<{ n: string }>(
      "SELECT count(*)::int AS n FROM tracker_entries WHERE user_id = $1",
      [userId],
    );
    return Number(r.rows[0]?.n ?? 0);
  }

  async trackerInsert(t: NewTracker): Promise<TrackerRow> {
    const r = await this.pool.query<TrackerRow>(
      `INSERT INTO tracker_entries (id, user_id, formasi_id, status, snapshot)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [t.id, t.userId, t.formasiId, t.status, JSON.stringify(t.snapshot)],
    );
    return r.rows[0];
  }

  async trackerUpdateStatus(
    userId: string,
    id: string,
    status: string,
  ): Promise<TrackerRow | undefined> {
    const r = await this.pool.query<TrackerRow>(
      `UPDATE tracker_entries SET status = $3
       WHERE user_id = $1 AND id = $2 RETURNING *`,
      [userId, id, status],
    );
    return r.rows[0];
  }

  async trackerDelete(userId: string, id: string): Promise<boolean> {
    const r = await this.pool.query(
      "DELETE FROM tracker_entries WHERE user_id = $1 AND id = $2",
      [userId, id],
    );
    return (r.rowCount ?? 0) > 0;
  }

  async leaderboardUpsert(entry: NewLeaderboard): Promise<LeaderboardRow> {
    const r = await this.pool.query<LeaderboardRow>(
      `INSERT INTO leaderboard (user_id, track, nama, xp, level, boss_score)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, track) DO UPDATE
        SET nama = EXCLUDED.nama,
            xp = EXCLUDED.xp,
            level = EXCLUDED.level,
            boss_score = GREATEST(EXCLUDED.boss_score, leaderboard.boss_score),
            updated_at = now()
       RETURNING *`,
      [entry.userId, entry.track, entry.nama, entry.xp, entry.level, entry.bossScore],
    );
    return r.rows[0];
  }

  async leaderboardList(limit: number, track: string): Promise<LeaderboardRow[]> {
    const r = await this.pool.query<LeaderboardRow>(
      `SELECT user_id, track, nama, xp, level, boss_score, visible, updated_at
       FROM leaderboard
       WHERE track = $2 AND visible = true
       ORDER BY xp DESC, updated_at ASC
       LIMIT $1`,
      [limit, track],
    );
    return r.rows;
  }

  async leaderboardByUserId(
    userId: string,
    track: string,
  ): Promise<LeaderboardRow | undefined> {
    const r = await this.pool.query<LeaderboardRow>(
      `SELECT user_id, track, nama, xp, level, boss_score, visible, updated_at
       FROM leaderboard WHERE user_id = $1 AND track = $2`,
      [userId, track],
    );
    return r.rows[0];
  }

  async setLeaderboardVisible(
    userId: string,
    track: string,
    visible: boolean,
  ): Promise<LeaderboardRow | undefined> {
    const r = await this.pool.query<LeaderboardRow>(
      `UPDATE leaderboard SET visible = $3, updated_at = now()
       WHERE user_id = $1 AND track = $2 RETURNING *`,
      [userId, track, visible],
    );
    return r.rows[0];
  }

  /** Sinkronkan nama tampilan ke semua baris leaderboard milik user (lintas track). */
  async setLeaderboardNama(userId: string, nama: string | null): Promise<void> {
    await this.pool.query(
      "UPDATE leaderboard SET nama = $2, updated_at = now() WHERE user_id = $1",
      [userId, nama],
    );
  }

  async createPaymentOrder(o: {
    userId: string;
    merchantOrderId: string;
    jumlah: number;
    channel?: string;
  }): Promise<PaymentOrderRow> {
    const r = await this.pool.query<PaymentOrderRow>(
      `INSERT INTO payment_orders (user_id, merchant_order_id, jumlah, channel)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [o.userId, o.merchantOrderId, o.jumlah, o.channel ?? null],
    );
    return r.rows[0];
  }

  async paymentOrderByMerchantOrderId(
    merchantOrderId: string,
  ): Promise<PaymentOrderRow | undefined> {
    const r = await this.pool.query<PaymentOrderRow>(
      "SELECT * FROM payment_orders WHERE merchant_order_id = $1",
      [merchantOrderId],
    );
    return r.rows[0];
  }

  async setPaymentOrderStatus(
    merchantOrderId: string,
    status: string,
  ): Promise<void> {
    await this.pool.query(
      "UPDATE payment_orders SET status = $2 WHERE merchant_order_id = $1",
      [merchantOrderId, status],
    );
  }

  async insertEntitlement(e: NewEntitlement): Promise<EntitlementRow> {
    const r = await this.pool.query<EntitlementRow>(
      `INSERT INTO user_entitlements
         (user_id, jenis, sumber, aktif_dari, aktif_sampai, referensi)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        e.userId,
        e.jenis,
        e.sumber,
        e.aktifDari,
        e.aktifSampai,
        e.referensi ?? null,
      ],
    );
    return r.rows[0];
  }

  async activeEntitlements(
    userId: string,
    now: Date,
  ): Promise<EntitlementRow[]> {
    const r = await this.pool.query<EntitlementRow>(
      `SELECT * FROM user_entitlements
       WHERE user_id = $1 AND aktif_dari <= $2 AND aktif_sampai > $2
       ORDER BY aktif_sampai DESC`,
      [userId, now],
    );
    return r.rows;
  }

  async quotaDrillUsed(
    userId: string,
    track: string,
    day: string,
  ): Promise<number> {
    const r = await this.pool.query<{ n: string }>(
      `SELECT drill_used::int AS n FROM user_quota
       WHERE user_id = $1 AND track = $2 AND day = $3`,
      [userId, track, day],
    );
    return Number(r.rows[0]?.n ?? 0);
  }

  /** Tambah pemakaian drill secara atomik; kembalikan angka baru. */
  async quotaAddDrill(
    userId: string,
    track: string,
    day: string,
    n: number,
  ): Promise<number> {
    if (n <= 0) return this.quotaDrillUsed(userId, track, day);
    const r = await this.pool.query<{ n: string }>(
      `INSERT INTO user_quota (user_id, track, day, drill_used)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, track, day) DO UPDATE
         SET drill_used = user_quota.drill_used + EXCLUDED.drill_used
       RETURNING drill_used::int AS n`,
      [userId, track, day, n],
    );
    return Number(r.rows[0].n);
  }

  /** Sesi battle yang sudah dilayani hari ini (kolom baru, bukan drill_used). */
  async quotaSessionsUsed(
    userId: string,
    track: string,
    day: string,
  ): Promise<number> {
    const r = await this.pool.query<{ n: string }>(
      `SELECT sessions_used::int AS n FROM user_quota
       WHERE user_id = $1 AND track = $2 AND day = $3`,
      [userId, track, day],
    );
    return Number(r.rows[0]?.n ?? 0);
  }

  /** Kredit sesi (+1 per iklan) yang meniadakan pemakaian sesi. */
  async quotaBonus(
    userId: string,
    track: string,
    day: string,
  ): Promise<number> {
    const r = await this.pool.query<{ n: string }>(
      `SELECT sessions_bonus::int AS n FROM user_quota
       WHERE user_id = $1 AND track = $2 AND day = $3`,
      [userId, track, day],
    );
    return Number(r.rows[0]?.n ?? 0);
  }

  /** Tambah pemakaian sesi battle secara atomik; kembalikan angka baru. */
  async quotaAddSession(
    userId: string,
    track: string,
    day: string,
    n: number = 1,
  ): Promise<number> {
    const r = await this.pool.query<{ n: string }>(
      `INSERT INTO user_quota (user_id, track, day, sessions_used)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, track, day) DO UPDATE
         SET sessions_used = user_quota.sessions_used + EXCLUDED.sessions_used
       RETURNING sessions_used::int AS n`,
      [userId, track, day, n],
    );
    return Number(r.rows[0].n);
  }

  /** Tambah kredit sesi (+1 iklan) secara atomik; kembalikan angka baru. */
  async quotaAddBonus(
    userId: string,
    track: string,
    day: string,
    n: number = 1,
  ): Promise<number> {
    const r = await this.pool.query<{ n: string }>(
      `INSERT INTO user_quota (user_id, track, day, sessions_bonus)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, track, day) DO UPDATE
         SET sessions_bonus = user_quota.sessions_bonus + EXCLUDED.sessions_bonus
       RETURNING sessions_bonus::int AS n`,
      [userId, track, day, n],
    );
    return Number(r.rows[0].n);
  }

  async logPaymentCallback(
    merchantOrderId: string | null,
    verified: boolean,
    payload: unknown,
  ): Promise<void> {
    await this.pool.query(
      `INSERT INTO payment_callback_log (merchant_order_id, verified, payload)
       VALUES ($1, $2, $3)`,
      [merchantOrderId, verified, JSON.stringify(payload)],
    );
  }
}
