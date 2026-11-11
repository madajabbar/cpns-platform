import { HttpException, Inject, Injectable } from "@nestjs/common";
import Redis from "ioredis";

export const RATE_STORE = Symbol("RATE_STORE");

export interface RateStore {
  incr(key: string, ttlSeconds: number): Promise<number>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  get(key: string): Promise<string | null>;
  ttl(key: string): Promise<number>;
  del(key: string): Promise<void>;
}

/** Implementasi Valkey (Redis) - koneksi malas (lazy). */
@Injectable()
export class ValkeyRateStore implements RateStore {
  private client: Redis | null = null;

  private conn(): Redis {
    if (!this.client) {
      this.client = new Redis(process.env.REDIS_URL ?? "redis://valkey:6379", {
        lazyConnect: true,
        maxRetriesPerRequest: 2,
      });
    }
    return this.client;
  }

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const redis = this.conn();
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, ttlSeconds);
    return n;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.conn().set(key, value, "EX", ttlSeconds);
  }

  async get(key: string): Promise<string | null> {
    return this.conn().get(key);
  }

  async ttl(key: string): Promise<number> {
    return this.conn().ttl(key);
  }

  async del(key: string): Promise<void> {
    await this.conn().del(key);
  }
}

interface Limits {
  registerLimit: number;
  loginLimit: number;
  registerWindowSec: number;
  loginWindowSec: number;
  lockThreshold: number;
  lockSec: number;
}

@Injectable()
export class AuthRateLimiter {
  constructor(@Inject(RATE_STORE) private store: RateStore) {}

  private limits(): Limits {
    return {
      registerLimit: Number(process.env.REGISTER_RATE_LIMIT ?? 20),
      loginLimit: Number(process.env.LOGIN_RATE_LIMIT ?? 60),
      registerWindowSec: 3600,
      loginWindowSec: 900,
      lockThreshold: Number(process.env.ACCOUNT_LOCK_THRESHOLD ?? 10),
      lockSec: Number(process.env.ACCOUNT_LOCK_SECONDS ?? 900),
    };
  }

  private tooMany(retryAfterSec: number): never {
    throw new HttpException(
      { error: "terlalu_banyak_percobaan", retryAfterSec },
      429,
    );
  }

  async assertRegister(ip: string): Promise<void> {
    const l = this.limits();
    const n = await this.store.incr(`rl:reg:${ip}`, l.registerWindowSec);
    if (n > l.registerLimit) this.tooMany(l.registerWindowSec);
  }

  async assertLogin(ip: string): Promise<void> {
    const l = this.limits();
    const n = await this.store.incr(`rl:log:${ip}`, l.loginWindowSec);
    if (n > l.loginLimit) this.tooMany(l.loginWindowSec);
  }

  /** null = tidak terkunci; angka = sisa detik terkunci. */
  async accountLockRetry(email: string): Promise<number | null> {
    const raw = await this.store.get(`lock:${email}`);
    if (!raw) return null;
    const ttl = await this.store.ttl(`lock:${email}`);
    return ttl > 0 ? ttl : 1;
  }

  async recordLoginFailure(email: string): Promise<void> {
    const l = this.limits();
    const n = await this.store.incr(`fail:${email}`, l.lockSec);
    if (n >= l.lockThreshold) {
      await this.store.set(`lock:${email}`, "1", l.lockSec);
    }
  }

  async clearLoginFailures(email: string): Promise<void> {
    await this.store.del(`fail:${email}`);
    await this.store.del(`lock:${email}`);
  }
}
