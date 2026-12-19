import {
  corsOrigins,
  ephemeralStoreKind,
  webBaseUrl,
} from "../src/config";
import {
  PostgresEphemeralStore,
  UpstashRestEphemeralStore,
} from "../src/store/ephemeral-store";
import { MIGRATIONS } from "../src/db/migrations";
import { poolMaxFromEnv } from "../src/db/pool";

describe("pemilihan backend ephemeral (irisan 3)", () => {
  it("auto di luar serverless = valkey (fallback lama tidak berubah)", () => {
    expect(ephemeralStoreKind({})).toBe("valkey");
  });
  it("auto di Vercel tanpa Upstash = postgres TTL", () => {
    expect(ephemeralStoreKind({ VERCEL: "1" })).toBe("postgres");
    expect(ephemeralStoreKind({ VIDYA_SERVERLESS: "1" })).toBe("postgres");
  });
  it("auto dengan env Upstash = upstash REST", () => {
    expect(
      ephemeralStoreKind({
        VERCEL: "1",
        UPSTASH_REDIS_REST_URL: "https://contoh.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "token-uji",
      }),
    ).toBe("upstash");
    expect(
      ephemeralStoreKind({
        KV_REST_API_URL: "https://contoh.upstash.io",
        KV_REST_API_TOKEN: "token-uji",
      }),
    ).toBe("upstash");
  });
  it("eksplisit menang; nilai asing ditolak", () => {
    expect(ephemeralStoreKind({ EPHEMERAL_STORE: "postgres" })).toBe("postgres");
    expect(ephemeralStoreKind({ EPHEMERAL_STORE: "valkey", VERCEL: "1" })).toBe(
      "valkey",
    );
    expect(() => ephemeralStoreKind({ EPHEMERAL_STORE: "memcached" })).toThrow();
  });
});

describe("config env CORS / WEB_BASE (irisan 3)", () => {
  it("CORS_ORIGINS dari env, fallback daftar lama", () => {
    expect(corsOrigins({ CORS_ORIGINS: "https://a.example, https://b.example/" })).toEqual([
      "https://a.example",
      "https://b.example",
    ]);
    expect(corsOrigins({})).toContain("https://journeyofvidya.akusedang.online");
  });
  it("WEB_BASE_URL dari env; tanpa env diturunkan dari redirect URI", () => {
    expect(
      webBaseUrl("https://api.example/auth/google/callback", {
        WEB_BASE_URL: "https://web.example/",
      }),
    ).toBe("https://web.example");
    expect(
      webBaseUrl("https://journey.example/api/auth/google/callback", {}),
    ).toBe("https://journey.example");
    expect(() => webBaseUrl(undefined, {})).toThrow();
  });
  it("pool serverless default lebih kecil, env tetap menang", () => {
    expect(poolMaxFromEnv(undefined, {})).toBe(5);
    expect(poolMaxFromEnv(undefined, { VERCEL: "1" })).toBe(2);
    expect(poolMaxFromEnv("4", { VERCEL: "1" })).toBe(4);
  });
  it("migrasi 0002 membuat ephemeral_kv tanpa perintah destruktif", () => {
    const m = MIGRATIONS.find((x) => x.id === "0002_ephemeral_kv");
    expect(m).toBeDefined();
    expect(m!.sql).toContain("CREATE TABLE IF NOT EXISTS ephemeral_kv");
    expect(m!.sql).not.toMatch(/DROP TABLE|TRUNCATE/i);
  });
});

describe("UpstashRestEphemeralStore", () => {
  it("mengirim perintah REST yang benar tanpa TCP", async () => {
    const calls: { url: string; body: unknown }[] = [];
    const fakeFetch = (async (url: string, init: { body: string }) => {
      const body = JSON.parse(init.body);
      calls.push({ url, body });
      const result = Array.isArray(body[0])
        ? [{ result: 3 }, { result: 1 }]
        : { result: body[0] === "GET" || body[0] === "GETDEL" ? "nilai" : "OK" };
      return { ok: true, status: 200, json: async () => result };
    }) as unknown as typeof fetch;
    const store = new UpstashRestEphemeralStore(
      "https://contoh.upstash.io",
      "token-uji",
      fakeFetch,
    );
    await store.set("k", "v", 60);
    expect(await store.get("k")).toBe("nilai");
    expect(await store.take("k")).toBe("nilai");
    expect(await store.incr("rl:x", 900)).toBe(3);
    expect(calls[0].body).toEqual(["SET", "k", "v", "EX", 60]);
    expect(calls[2].body).toEqual(["GETDEL", "k"]);
    expect(calls[3].url).toBe("https://contoh.upstash.io/pipeline");
    expect(calls[3].body).toEqual([
      ["INCR", "rl:x"],
      ["EXPIRE", "rl:x", 900, "NX"],
    ]);
  });
});

describe("PostgresEphemeralStore (SQL)", () => {
  it("incr atomik satu statement; take menghapus sambil mengambil", async () => {
    const queries: string[] = [];
    const fakePool = {
      query: async (sql: string) => {
        queries.push(sql);
        if (sql.includes("RETURNING value AS n")) return { rows: [{ n: "2" }] };
        if (sql.includes("RETURNING value")) return { rows: [{ value: "kode" }] };
        return { rows: [] };
      },
    };
    const store = new PostgresEphemeralStore(fakePool as never);
    expect(await store.incr("rl:log:1.2.3.4", 900)).toBe(2);
    expect(queries[0]).toContain("ON CONFLICT (key) DO UPDATE");
    expect(queries[0]).toContain("expires_at <= now()");
    expect(await store.take("google_login_code:x")).toBe("kode");
    expect(queries[1]).toContain("DELETE FROM ephemeral_kv");
    expect(queries[1]).toContain("expires_at > now()");
  });
});
