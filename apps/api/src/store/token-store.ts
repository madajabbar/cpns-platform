import { Injectable } from "@nestjs/common";
import Redis from "ioredis";

/**
 * Penyimpanan token ephemeral (state OAuth & kode sekali pakai).
 * Dipisah jadi interface agar test bisa menyuntikkan fake tanpa Valkey.
 */
export interface TokenStore {
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<void>;
}

/**
 * Implementasi Valkey (Redis) — koneksi malas (lazy) agar modul tetap
 * bisa dibangun/diuji tanpa Valkey berjalan. Hanya tersambung saat dipakai.
 */
@Injectable()
export class ValkeyTokenStore implements TokenStore {
  private client: Redis | null = null;

  private conn(): Redis {
    if (!this.client) {
      const url = process.env.REDIS_URL ?? "redis://valkey:6379";
      this.client = new Redis(url, {
        maxRetriesPerRequest: 2,
        lazyConnect: false,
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
}
