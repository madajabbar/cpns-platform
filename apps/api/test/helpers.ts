import { RateStore } from "../src/auth/auth-rate-limiter";

/** Fake RateStore in-memory dengan TTL realistis untuk uji rate-limit. */
export class FakeRateStore implements RateStore {
  private data = new Map<string, { v: number; t: number }>();

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const now = Date.now();
    const e = this.data.get(key);
    const prev = e && now < e.t ? e.v : 0;
    const v = prev + 1;
    this.data.set(key, { v, t: now + ttlSeconds * 1000 });
    return v;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    this.data.set(key, { v: Number(value), t: Date.now() + ttlSeconds * 1000 });
  }

  async get(key: string): Promise<string | null> {
    const e = this.data.get(key);
    if (!e || Date.now() >= e.t) return null;
    return String(e.v);
  }

  async ttl(key: string): Promise<number> {
    const e = this.data.get(key);
    if (!e || Date.now() >= e.t) return 0;
    return Math.max(1, Math.round((e.t - Date.now()) / 1000));
  }

  async del(key: string): Promise<void> {
    this.data.delete(key);
  }
}
