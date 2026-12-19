import { createServer, type Server } from "http";
import request from "supertest";

/**
 * Parity jalur Vercel Function: handler serverless yang sama dengan
 * yang diekspor apps/api/api/index.js, prefix /api, tanpa listen
 * permanen dan tanpa migrasi startup. Database tidak disentuh
 * (health/CORS/404/dorman) — alur DB penuh dibuktikan smoke lokal.
 */
describe("handler serverless (irisan 3)", () => {
  let server: Server;
  let handler: (req: never, res: never) => Promise<void>;
  const saved = { ...process.env };

  beforeAll(async () => {
    process.env.JWT_SECRET = "rahasia-uji-serverless";
    process.env.DATABASE_URL =
      "postgres://uji:uji@127.0.0.1:1/uji_tidak_disentuh";
    process.env.EPHEMERAL_STORE = "postgres";
    process.env.VIDYA_SERVERLESS = "1";
    process.env.CORS_ORIGINS = "https://contoh.example";
    delete process.env.PAYMENTS_ENABLED;
    delete process.env.GOOGLE_SSO_ENABLED;
    const mod = await import("../src/serverless");
    mod.resetServerlessCacheForTest();
    handler = mod.default as typeof handler;
    server = createServer((req, res) => void handler(req as never, res as never));
    await new Promise<void>((r) => server.listen(0, r));
  });

  afterAll(async () => {
    await new Promise<void>((r) => server.close(() => r()));
    process.env = saved;
  });

  it("GET /api/health = 200 {status:ok} (parity rute lama di bawah prefix)", async () => {
    const res = await request(server).get("/api/health").expect(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("prefix bare dinormalkan: /health dan /api polos = health (IOFI-20261220-02)", async () => {
    const bare = await request(server).get("/health").expect(200);
    expect(bare.body).toEqual({ status: "ok" });
    const polos = await request(server).get("/api").expect(200);
    expect(polos.body).toEqual({ status: "ok" });
    const metaBare = await request(server).get("/battle/meta");
    expect(metaBare.status).not.toBe(404);
  });

  it("CORS hanya origin dari env CORS_ORIGINS", async () => {
    const ok = await request(server)
      .get("/api/health")
      .set("Origin", "https://contoh.example")
      .expect(200);
    expect(ok.headers["access-control-allow-origin"]).toBe(
      "https://contoh.example",
    );
    const no = await request(server)
      .get("/api/health")
      .set("Origin", "https://asing.example")
      .expect(200);
    expect(no.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("Google SSO dorman = 404, payments checkout tanpa auth = 401", async () => {
    await request(server).get("/api/auth/google").expect(404);
    await request(server).post("/api/payments/checkout").expect(401);
  });

  it("invocation hangat memakai instance cache yang sama", async () => {
    const mod = await import("../src/serverless");
    const a = await mod.getServerlessHandler();
    const b = await mod.getServerlessHandler();
    expect(a).toBe(b);
  });
});
