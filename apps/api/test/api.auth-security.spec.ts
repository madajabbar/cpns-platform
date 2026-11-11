import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { DbService } from "../src/db";
import { AuthRateLimiter, RATE_STORE } from "../src/auth/auth-rate-limiter";
import { TurnstileClient } from "../src/auth/turnstile.client";
import { FakeRateStore } from "./helpers";

/** Fake DbService in-memory — subset auth (register/login). */
class FakeDb {
  users: Array<Record<string, unknown>> = [];
  idSeq = 0;

  async userByEmail(email: string) {
    return this.users.find((u) => u.email === email);
  }
  async createUser(u: { email: string; passwordHash: string }) {
    const row = {
      id: String(++this.idSeq),
      email: u.email,
      password_hash: u.passwordHash,
      google_sub: null,
      nama: null,
      jenjang: null,
      prodi_id: null,
      created_at: new Date(),
    };
    this.users.push(row);
    return row;
  }
  async userById(id: string) {
    return this.users.find((u) => u.id === id);
  }
}

/** Fake TurnstileClient — siteverify di-mock, tanpa panggil Cloudflare. */
class FakeTurnstile {
  valid = true;
  called = 0;
  async verify(token: string): Promise<boolean> {
    this.called++;
    return this.valid && Boolean(token);
  }
}

interface Ctx {
  app: INestApplication;
  turnstile: FakeTurnstile;
  store: FakeRateStore;
}

async function makeApp(env: Record<string, string> = {}): Promise<Ctx> {
  process.env.JWT_SECRET = "test-secret";
  process.env.TURNSTILE_ENABLED = env.TURNSTILE_ENABLED ?? "false";
  if (env.TURNSTILE_ENABLED === "true") {
    process.env.TURNSTILE_SECRET_KEY = "secret-test";
  }
  if (env.REGISTER_RATE_LIMIT) process.env.REGISTER_RATE_LIMIT = env.REGISTER_RATE_LIMIT;
  if (env.LOGIN_RATE_LIMIT) process.env.LOGIN_RATE_LIMIT = env.LOGIN_RATE_LIMIT;
  if (env.ACCOUNT_LOCK_THRESHOLD) process.env.ACCOUNT_LOCK_THRESHOLD = env.ACCOUNT_LOCK_THRESHOLD;

  const turnstile = new FakeTurnstile();
  const store = new FakeRateStore();
  const moduleRef = await Test.createTestingModule({
    controllers: [AuthController],
    providers: [
      AuthService,
      JwtAuthGuard,
      { provide: DbService, useValue: new FakeDb() },
      AuthRateLimiter,
      { provide: RATE_STORE, useValue: store },
      { provide: TurnstileClient, useValue: turnstile },
    ],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, turnstile, store };
}

async function closeApp(ctx: Ctx): Promise<void> {
  await ctx.app.close();
  delete process.env.JWT_SECRET;
  delete process.env.TURNSTILE_ENABLED;
  delete process.env.TURNSTILE_SECRET_KEY;
  delete process.env.REGISTER_RATE_LIMIT;
  delete process.env.LOGIN_RATE_LIMIT;
  delete process.env.ACCOUNT_LOCK_THRESHOLD;
}

const NORMAL_429 = (res: request.Response) => {
  expect(res.status).toBe(429);
  expect(res.body.error).toBe("terlalu_banyak_percobaan");
  expect(typeof res.body.retryAfterSec).toBe("number");
  expect(res.body.retryAfterSec).toBeGreaterThan(0);
};

describe("rate limit register (20/IP/jam default; kecilkan utk uji)", () => {
  let ctx: Ctx;
  beforeAll(async () => {
    ctx = await makeApp({ REGISTER_RATE_LIMIT: "5" });
  });
  afterAll(async () => closeApp(ctx));

  it("6 pendaftaran IP sama → 429 {error, retryAfterSec}", async () => {
    const srv = ctx.app.getHttpServer();
    for (let i = 1; i <= 5; i++) {
      await request(srv)
        .post("/auth/register")
        .send({ email: `rl${i}@example.com`, password: "rahasia123" })
        .expect(201);
    }
    const res = await request(srv)
      .post("/auth/register")
      .send({ email: "rl6@example.com", password: "rahasia123" });
    NORMAL_429(res);
  });
});

describe("rate limit login (60/IP/15 menit default; kecilkan utk uji)", () => {
  let ctx: Ctx;
  beforeAll(async () => {
    ctx = await makeApp({ LOGIN_RATE_LIMIT: "3" });
    await request(ctx.app.getHttpServer())
      .post("/auth/register")
      .send({ email: "log@example.com", password: "rahasia123" })
      .expect(201);
  });
  afterAll(async () => closeApp(ctx));

  it("4 login IP sama → 429", async () => {
    const srv = ctx.app.getHttpServer();
    for (let i = 0; i < 3; i++) {
      await request(srv)
        .post("/auth/login")
        .send({ email: "log@example.com", password: "rahasia123" })
        .expect(200);
    }
    const res = await request(srv)
      .post("/auth/login")
      .send({ email: "log@example.com", password: "rahasia123" });
    NORMAL_429(res);
  });
});

describe("backoff akun: 10 gagal (kecilkan) -> kunci, pulih setelah TTL", () => {
  let ctx: Ctx;
  beforeAll(async () => {
    ctx = await makeApp({ ACCOUNT_LOCK_THRESHOLD: "3" });
    await request(ctx.app.getHttpServer())
      .post("/auth/register")
      .send({ email: "lock@example.com", password: "rahasia123" })
      .expect(201);
  });
  afterAll(async () => closeApp(ctx));

  it("3 gagal login -> 4th terkunci walau password benar", async () => {
    const srv = ctx.app.getHttpServer();
    for (let i = 0; i < 3; i++) {
      await request(srv)
        .post("/auth/login")
        .send({ email: "lock@example.com", password: "salah123" })
        .expect(401);
    }
    const res = await request(srv)
      .post("/auth/login")
      .send({ email: "lock@example.com", password: "rahasia123" });
    NORMAL_429(res);
  });

  it("pulih setelah terkunci berakhir (TTL) -> login benar 200", async () => {
    // Simulasi TTL kedaluwarsa: hapus kunci (setara menunggu 15 menit).
    await ctx.store.del("lock:lock@example.com");
    await ctx.store.del("fail:lock@example.com");
    await request(ctx.app.getHttpServer())
      .post("/auth/login")
      .send({ email: "lock@example.com", password: "rahasia123" })
      .expect(200);
  });
});

describe("Turnstile OFF (default) -> register normal tanpa token", () => {
  let ctx: Ctx;
  beforeAll(async () => {
    ctx = await makeApp();
  });
  afterAll(async () => closeApp(ctx));

  it("register tanpa turnstileToken → 201", async () => {
    await request(ctx.app.getHttpServer())
      .post("/auth/register")
      .send({ email: "off@example.com", password: "rahasia123" })
      .expect(201);
    expect(ctx.turnstile.called).toBe(0);
  });
});

describe("Turnstile ON -> token wajib, siteverify di-mock", () => {
  let ctx: Ctx;
  beforeAll(async () => {
    ctx = await makeApp({ TURNSTILE_ENABLED: "true" });
  });
  afterAll(async () => closeApp(ctx));

  it("register tanpa token → 400", async () => {
    await request(ctx.app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ts-none@example.com", password: "rahasia123" })
      .expect(400);
  });

  it("register token valid (mock) → 201", async () => {
    ctx.turnstile.valid = true;
    await request(ctx.app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ts-ok@example.com", password: "rahasia123", turnstileToken: "mock-token" })
      .expect(201);
    expect(ctx.turnstile.called).toBeGreaterThan(0);
  });

  it("register token invalid (mock) → 400", async () => {
    ctx.turnstile.valid = false;
    await request(ctx.app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ts-bad@example.com", password: "rahasia123", turnstileToken: "mock-bad" })
      .expect(400);
  });
});
