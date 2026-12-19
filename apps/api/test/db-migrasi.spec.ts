import {
  buildPoolConfig,
  normalizeConnectionString,
  poolMaxFromEnv,
} from "../src/db/pool";
import { MIGRATIONS } from "../src/db/migrations";
import { runMigrations } from "../src/db/migrate";
import type { Pool } from "pg";

describe("pool Neon (irisan 2)", () => {
  it("pool kecil: default 5, PGPOOL_MAX dibatasi 1..10", () => {
    expect(poolMaxFromEnv(undefined)).toBe(5);
    expect(poolMaxFromEnv("3")).toBe(3);
    expect(poolMaxFromEnv("50")).toBe(10);
    expect(poolMaxFromEnv("0")).toBe(5);
    expect(poolMaxFromEnv("bukan-angka")).toBe(5);
  });

  it("host Neon -> SSL verifikasi penuh, channel_binding dibuang", () => {
    const { connectionString, ssl } = normalizeConnectionString(
      "postgresql://user:pass@ep-xxx-pooler.ap-southeast-1.aws.neon.tech/vidya?sslmode=require&channel_binding=require",
    );
    expect(ssl).toEqual({ rejectUnauthorized: true });
    expect(connectionString).not.toContain("channel_binding");
    expect(connectionString).not.toContain("sslmode");
  });

  it("sslmode=require di host mana pun -> SSL aktif", () => {
    const { ssl } = normalizeConnectionString(
      "postgres://u:p@db.example.com:5432/vidya?sslmode=require",
    );
    expect(ssl).toEqual({ rejectUnauthorized: true });
  });

  it("Postgres lokal rehearsal -> tanpa SSL paksa", () => {
    const { ssl } = normalizeConnectionString(
      "postgres://postgres@127.0.0.1:55432/vidya_rehearsal",
    );
    expect(ssl).toBeUndefined();
  });

  it("sslmode=disable dihormati walau host Neon", () => {
    const { ssl } = normalizeConnectionString(
      "postgresql://u:p@ep-xxx.aws.neon.tech/vidya?sslmode=disable",
    );
    expect(ssl).toBeUndefined();
  });

  it("connection string hanya dari env; tanpa env -> error jelas", () => {
    expect(() => buildPoolConfig({})).toThrow("DATABASE_URL tidak diatur");
    const cfg = buildPoolConfig({
      DATABASE_URL: "postgres://postgres@127.0.0.1:55432/vidya_rehearsal",
    });
    expect(cfg.max).toBe(5);
    expect(cfg.allowExitOnIdle).toBe(true);
  });
});

describe("daftar migrasi", () => {
  it("id unik dan berurutan", () => {
    const ids = MIGRATIONS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(ids);
  });

  it("0001 memuat 8 tabel inventaris irisan 1, tanpa perintah destruktif", () => {
    const sql = MIGRATIONS[0].sql;
    for (const t of [
      "users",
      "user_progress",
      "tracker_entries",
      "leaderboard",
      "payment_orders",
      "user_entitlements",
      "user_quota",
      "payment_callback_log",
    ]) {
      expect(sql).toContain(`CREATE TABLE IF NOT EXISTS ${t}`);
    }
    expect(sql).not.toMatch(/\bDELETE\s+FROM\b/i);
    expect(sql).not.toMatch(/\bTRUNCATE\b/i);
    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
  });
});

describe("runner migrasi", () => {
  function fakePool(doneIds: string[], failOnSql?: string) {
    const queries: string[] = [];
    const client = {
      query: jest.fn(async (sql: string) => {
        queries.push(sql);
        if (failOnSql && sql.includes(failOnSql)) {
          throw new Error("gagal dummy");
        }
        if (sql.startsWith("SELECT id FROM schema_migrations")) {
          return { rows: doneIds.map((id) => ({ id })) };
        }
        return { rows: [] };
      }),
      release: jest.fn(),
    };
    const pool = { connect: jest.fn(async () => client) } as unknown as Pool;
    return { pool, queries, client };
  }

  it("menerapkan yang belum jalan di bawah advisory lock + transaksi", async () => {
    const { pool, queries } = fakePool([]);
    const res = await runMigrations(pool, [{ id: "0001_x", sql: "CREATE TABLE x();" }]);
    expect(res).toEqual({ applied: ["0001_x"], skipped: [] });
    expect(queries[0]).toContain("pg_advisory_lock");
    expect(queries).toContain("BEGIN");
    expect(queries).toContain("COMMIT");
    expect(queries[queries.length - 1]).toContain("pg_advisory_unlock");
  });

  it("melewati yang sudah tercatat (jalan dua kali = tidak berubah)", async () => {
    const { pool, queries } = fakePool(["0001_x"]);
    const res = await runMigrations(pool, [{ id: "0001_x", sql: "CREATE TABLE x();" }]);
    expect(res).toEqual({ applied: [], skipped: ["0001_x"] });
    expect(queries).not.toContain("BEGIN");
  });

  it("gagal di tengah -> ROLLBACK dan lock tetap dilepas", async () => {
    const { pool, queries } = fakePool([], "CREATE TABLE x");
    await expect(
      runMigrations(pool, [{ id: "0001_x", sql: "CREATE TABLE x();" }]),
    ).rejects.toThrow("gagal dummy");
    expect(queries).toContain("ROLLBACK");
    expect(queries).not.toContain("COMMIT");
    expect(queries[queries.length - 1]).toContain("pg_advisory_unlock");
  });
});
