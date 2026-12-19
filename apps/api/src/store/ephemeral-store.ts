import { Injectable } from "@nestjs/common";
import Redis from "ioredis";
import type { Pool } from "pg";
import {
  ephemeralStoreKind,
  upstashRestEnv,
  type EphemeralStoreKind,
} from "../config";
import type { DbService } from "../db";

/**
 * Penyimpanan ephemeral ber-TTL: state OAuth Google, kode login sekali
 * pakai, penghitung rate-limit auth, dan lockout akun.
 *
 * Irisan 3 migrasi Vercel+Neon: Valkey TCP tidak cocok untuk Vercel
 * Function (koneksi persisten per instance), jadi backend dipilih dari
 * env (lihat ephemeralStoreKind di config.ts):
 * - postgres: tabel ephemeral_kv di Neon yang sama (migrasi 0002),
 *   memakai pool DbService yang sudah ada — tanpa koneksi tambahan.
 * - upstash: Upstash Redis REST (HTTPS, tanpa TCP) bila env tersedia.
 * - valkey: perilaku lama untuk API fallback di server boss.
 * Semantik semua backend sama: set/get/del/take/incr/ttl dengan TTL.
 */
export interface TokenStore {
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<void>;
  /** Ambil lalu hapus atomik (kode sekali pakai / state OAuth). */
  take?(key: string): Promise<string | null>;
}

export interface RateStore {
  incr(key: string, ttlSeconds: number): Promise<number>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  get(key: string): Promise<string | null>;
  ttl(key: string): Promise<number>;
  del(key: string): Promise<void>;
}

export interface EphemeralStore extends TokenStore, RateStore {
  take(key: string): Promise<string | null>;
}

export const TOKEN_STORE = Symbol("TOKEN_STORE");
export const EPHEMERAL_STORE = Symbol("EPHEMERAL_STORE");

/** Backend Valkey (Redis TCP) — jalur lama, koneksi malas (lazy). */
@Injectable()
export class ValkeyEphemeralStore implements EphemeralStore {
  private client: Redis | null = null;

  private conn(): Redis {
    if (!this.client) {
      const url = process.env.REDIS_URL ?? "redis://valkey:6379";
      this.client = new Redis(url, {
        maxRetriesPerRequest: 2,
        lazyConnect: true,
      });
    }
    return this.client;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.conn().set(key, value, "EX", ttlSeconds);
  }

  async get(key: string): Promise<string | null> {
    return this.conn().get(key);
  }

  async del(key: string): Promise<void> {
    await this.conn().del(key);
  }

  async take(key: string): Promise<string | null> {
    return this.conn().getdel(key);
  }

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const redis = this.conn();
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, ttlSeconds);
    return n;
  }

  async ttl(key: string): Promise<number> {
    return this.conn().ttl(key);
  }
}

/**
 * Backend Postgres TTL (Neon). Satu baris per kunci di ephemeral_kv;
 * kedaluwarsa dinilai dari expires_at pada tiap operasi, jadi tidak
 * perlu job pembersih agar semantik benar. Baris kedaluwarsa tertimpa
 * saat kunci yang sama dipakai lagi. Penghapusan hanya per kunci
 * (del/take) — tidak ada bulk DELETE atas data apa pun.
 */
@Injectable()
export class PostgresEphemeralStore implements EphemeralStore {
  constructor(private pool: Pool) {}

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.pool.query(
      `INSERT INTO ephemeral_kv (key, value, expires_at)
       VALUES ($1, $2, now() + make_interval(secs => $3))
       ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value, expires_at = EXCLUDED.expires_at`,
      [key, value, ttlSeconds],
    );
  }

  async get(key: string): Promise<string | null> {
    const r = await this.pool.query<{ value: string }>(
      "SELECT value FROM ephemeral_kv WHERE key = $1 AND expires_at > now()",
      [key],
    );
    return r.rows[0]?.value ?? null;
  }

  async del(key: string): Promise<void> {
    await this.pool.query("DELETE FROM ephemeral_kv WHERE key = $1", [key]);
  }

  async take(key: string): Promise<string | null> {
    const r = await this.pool.query<{ value: string }>(
      `DELETE FROM ephemeral_kv
       WHERE key = $1 AND expires_at > now()
       RETURNING value`,
      [key],
    );
    return r.rows[0]?.value ?? null;
  }

  async incr(key: string, ttlSeconds: number): Promise<number> {
    // Atomik satu statement: kunci baru/kedaluwarsa mulai dari 1 dengan
    // jendela TTL baru; kunci hidup naik tanpa memperpanjang jendela
    // (semantik INCR + EXPIRE sekali di Redis).
    const r = await this.pool.query<{ n: string }>(
      `INSERT INTO ephemeral_kv (key, value, expires_at)
       VALUES ($1, '1', now() + make_interval(secs => $2))
       ON CONFLICT (key) DO UPDATE SET
         value = CASE WHEN ephemeral_kv.expires_at <= now()
                      THEN '1'
                      ELSE (ephemeral_kv.value::bigint + 1)::text END,
         expires_at = CASE WHEN ephemeral_kv.expires_at <= now()
                           THEN EXCLUDED.expires_at
                           ELSE ephemeral_kv.expires_at END
       RETURNING value AS n`,
      [key, ttlSeconds],
    );
    return Number(r.rows[0].n);
  }

  async ttl(key: string): Promise<number> {
    const r = await this.pool.query<{ ttl: string }>(
      `SELECT CEIL(EXTRACT(EPOCH FROM (expires_at - now())))::bigint AS ttl
       FROM ephemeral_kv WHERE key = $1 AND expires_at > now()`,
      [key],
    );
    if (!r.rows[0]) return -2;
    return Math.max(0, Number(r.rows[0].ttl));
  }
}

/**
 * Backend Upstash Redis REST: satu POST HTTPS per operasi (pipeline
 * untuk INCR+EXPIRE NX), tanpa koneksi TCP persisten. Token hanya
 * dari env, tidak pernah dicetak.
 */
@Injectable()
export class UpstashRestEphemeralStore implements EphemeralStore {
  constructor(
    private baseUrl: string,
    private token: string,
    private fetchFn: typeof fetch = fetch,
  ) {}

  private async command<T>(args: (string | number)[]): Promise<T> {
    const res = await this.fetchFn(this.baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
    if (!res.ok) {
      throw new Error(`Upstash REST gagal: HTTP ${res.status}`);
    }
    const data = (await res.json()) as { result?: T; error?: string };
    if (data.error) throw new Error(`Upstash REST gagal: ${data.error}`);
    return data.result as T;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.command(["SET", key, value, "EX", ttlSeconds]);
  }

  async get(key: string): Promise<string | null> {
    return this.command<string | null>(["GET", key]);
  }

  async del(key: string): Promise<void> {
    await this.command(["DEL", key]);
  }

  async take(key: string): Promise<string | null> {
    return this.command<string | null>(["GETDEL", key]);
  }

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const res = await this.fetchFn(`${this.baseUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, ttlSeconds, "NX"],
      ]),
    });
    if (!res.ok) {
      throw new Error(`Upstash REST gagal: HTTP ${res.status}`);
    }
    const data = (await res.json()) as { result?: number; error?: string }[];
    if (!Array.isArray(data) || data[0]?.error) {
      throw new Error(`Upstash REST gagal: ${data?.[0]?.error ?? "pipeline"}`);
    }
    return Number(data[0].result);
  }

  async ttl(key: string): Promise<number> {
    return this.command<number>(["TTL", key]);
  }
}

/** Buat backend ephemeral sesuai env; pool PG dipinjam dari DbService. */
export function createEphemeralStore(
  db: DbService,
  env: NodeJS.ProcessEnv = process.env,
): EphemeralStore {
  const kind: EphemeralStoreKind = ephemeralStoreKind(env);
  if (kind === "postgres") return new PostgresEphemeralStore(db.getPool());
  if (kind === "upstash") {
    const cfg = upstashRestEnv(env);
    if (!cfg) {
      throw new Error(
        "EPHEMERAL_STORE=upstash tapi UPSTASH_REDIS_REST_URL/TOKEN belum diatur",
      );
    }
    return new UpstashRestEphemeralStore(cfg.url, cfg.token);
  }
  return new ValkeyEphemeralStore();
}
