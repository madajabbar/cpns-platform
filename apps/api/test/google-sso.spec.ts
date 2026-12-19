import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { GoogleSsoController } from "../src/auth/google-sso.controller";
import { GoogleAuthService } from "../src/auth/google-sso.service";
import { GoogleGateway, GoogleUserInfo } from "../src/auth/google-gateway";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { DbService } from "../src/db";
import { FakeRateStore } from "./helpers";
import { AuthRateLimiter, RATE_STORE } from "../src/auth/auth-rate-limiter";
import { TurnstileClient } from "../src/auth/turnstile.client";
import { TOKEN_STORE } from "../src/store/ephemeral-store";

class FakeStore {
  m = new Map<string, string>();
  async set(k: string, v: string): Promise<void> {
    this.m.set(k, v);
  }
  async get(k: string): Promise<string | null> {
    return this.m.get(k) ?? null;
  }
  async del(k: string): Promise<void> {
    this.m.delete(k);
  }
}

type U = {
  id: string;
  email: string;
  password_hash: string | null;
  google_sub: string | null;
  nama: string | null;
};

class FakeDb {
  users: U[] = [];
  seq = 0;
  async userByEmail(email: string): Promise<U | undefined> {
    return this.users.find((u) => u.email === email);
  }
  async userById(id: string): Promise<U | undefined> {
    return this.users.find((u) => u.id === id);
  }
  async userByGoogleSub(sub: string): Promise<U | undefined> {
    return this.users.find((u) => u.google_sub === sub);
  }
  async linkGoogleSub(id: string, sub: string): Promise<U | undefined> {
    const u = this.users.find((x) => x.id === id);
    if (!u) return undefined;
    u.google_sub = sub;
    return u;
  }
  async createUser(p: {
    email: string;
    passwordHash: string | null;
    nama?: string;
    googleSub?: string;
  }): Promise<U> {
    const row: U = {
      id: String(++this.seq),
      email: p.email,
      password_hash: p.passwordHash,
      google_sub: p.googleSub ?? null,
      nama: p.nama ?? null,
    };
    this.users.push(row);
    return row;
  }
}

function extractCode(location: string): string {
  const q = new URL(location).searchParams;
  const code = q.get("code");
  if (!code) throw new Error("tidak ada kode pada redirect");
  return code;
}

describe("Google SSO", () => {
  let app: INestApplication;
  let fakeDb: FakeDb;
  let fakeStore: FakeStore;
  let gateway: { exchangeCode: () => Promise<string>; userInfo: () => Promise<GoogleUserInfo> };

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";
    process.env.GOOGLE_SSO_ENABLED = "true";
    process.env.GOOGLE_CLIENT_ID = "test-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";
    process.env.GOOGLE_REDIRECT_URI = "https://api.akusedang.online/auth/google/callback";
    process.env.WEB_BASE_URL = "https://akusedang.online";

    fakeDb = new FakeDb();
    fakeStore = new FakeStore();
    gateway = {
      exchangeCode: async () => "access-token",
      userInfo: async () => ({
        sub: "google-sub-1",
        email: "orang@example.com",
        emailVerified: true,
        name: "Orang",
      }),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController, GoogleSsoController],
      providers: [
        AuthService,
        JwtAuthGuard,
        GoogleAuthService,
        { provide: TOKEN_STORE, useValue: fakeStore },
        { provide: DbService, useValue: fakeDb },
        AuthRateLimiter,
        TurnstileClient,
        { provide: RATE_STORE, useValue: new FakeRateStore() },
        { provide: GoogleGateway, useValue: gateway },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.JWT_SECRET;
    delete process.env.GOOGLE_SSO_ENABLED;
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
    delete process.env.GOOGLE_REDIRECT_URI;
    delete process.env.WEB_BASE_URL;
  });

  it("GET /auth/google → 302 ke consent Google, state tersimpan", async () => {
    const res = await request(app.getHttpServer()).get("/auth/google").expect(302);
    const location = res.headers.location as string;
    expect(location.startsWith("https://accounts.google.com/o/oauth2/v2/auth?")).toBe(true);
    expect(location).toContain("client_id=test-client-id");
    expect(location).toContain("redirect_uri=");
    expect(location).toContain("scope=openid+email+profile");
    expect(location).toContain("access_type=online");
    expect(location).toContain("prompt=select_account");
    const state = new URL(location).searchParams.get("state") as string;
    expect(await fakeStore.get(`google_oauth_state:${state}`)).toBe("1");
  });

  it("callback akun baru → redirect /masuk/google?code, kode sekali pakai tukar JWT", async () => {
    await fakeStore.set("google_oauth_state:st-baru", "1");
    await fakeStore.set("google_oauth_state:st-baru2", "1");

    const res = await request(app.getHttpServer())
      .get("/auth/google/callback")
      .query({ code: "c1", state: "st-baru" })
      .expect(302);
    const location = res.headers.location as string;
    expect(location.startsWith("https://akusedang.online/masuk/google?code=")).toBe(true);
    expect(fakeDb.users).toHaveLength(1);
    expect(fakeDb.users[0].email).toBe("orang@example.com");
    expect(fakeDb.users[0].google_sub).toBe("google-sub-1");
    expect(fakeDb.users[0].password_hash).toBeNull();

    // state dipakai → hangus
    expect(await fakeStore.get("google_oauth_state:st-baru")).toBeNull();

    const code = extractCode(location);
    const ex = await request(app.getHttpServer())
      .post("/auth/google/exchange")
      .send({ code })
      .expect(200);
    expect(ex.body.token).toBeTruthy();
    expect(ex.body.user.email).toBe("orang@example.com");

    // kode sekali pakai → pemakaian kedua ditolak
    await request(app.getHttpServer())
      .post("/auth/google/exchange")
      .send({ code })
      .expect(401);
  });

  it("callback tautkan by email terverifikasi → google_sub melekat", async () => {
    await fakeDb.createUser({ email: "lama@example.com", passwordHash: "hash-lama" });
    gateway.userInfo = async () => ({
      sub: "google-sub-2",
      email: "lama@example.com",
      emailVerified: true,
      name: "Lama",
    });
    await fakeStore.set("google_oauth_state:st-lama", "1");

    await request(app.getHttpServer())
      .get("/auth/google/callback")
      .query({ code: "c2", state: "st-lama" })
      .expect(302);

    const user = fakeDb.users.find((u) => u.email === "lama@example.com");
    expect(user?.google_sub).toBe("google-sub-2");
    expect(user?.password_hash).toBe("hash-lama"); // akun lama tetap punya password
    expect(fakeDb.users).toHaveLength(2); // tidak membuat user baru
  });

  it("callback email belum terverifikasi → 401, tidak ada tautan/akun terbuat", async () => {
    const before = fakeDb.users.length;
    gateway.userInfo = async () => ({
      sub: "google-sub-unverified",
      email: "belum@example.com",
      emailVerified: false,
      name: "Belum",
    });
    await fakeStore.set("google_oauth_state:st-unverified", "1");

    await request(app.getHttpServer())
      .get("/auth/google/callback")
      .query({ code: "c-unverified", state: "st-unverified" })
      .expect(401);

    expect(fakeDb.users).toHaveLength(before); // tidak membuat akun baru
    // email tidak tertaut ke sub mana pun
    const match = fakeDb.users.find((u) => u.email === "belum@example.com");
    expect(match?.google_sub).not.toBe("google-sub-unverified");
  });

  it("callback state salah/dipakai → 401", async () => {
    await request(app.getHttpServer())
      .get("/auth/google/callback")
      .query({ code: "c3", state: "state-tidak-ada" })
      .expect(401);
  });

  it("login password untuk akun Google-only → 401 pesan ramah", async () => {
    await fakeDb.createUser({
      email: "only@example.com",
      passwordHash: null,
      googleSub: "g-only",
    });
    const res = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "only@example.com", password: "apa_saja" })
      .expect(401);
    expect(res.body.message).toContain("Login Google");
  });
});

describe("Google SSO nonaktif", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";
    delete process.env.GOOGLE_SSO_ENABLED;
    const moduleRef = await Test.createTestingModule({
      controllers: [GoogleSsoController],
      providers: [
        GoogleAuthService,
        { provide: TOKEN_STORE, useValue: new FakeStore() },
        { provide: DbService, useValue: new FakeDb() },
        { provide: GoogleGateway, useValue: { exchangeCode: async () => "", userInfo: async () => ({}) } },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.JWT_SECRET;
  });

  it("GET /auth/google → 404", () => {
    return request(app.getHttpServer()).get("/auth/google").expect(404);
  });

  it("GET /auth/google/callback → 404", () => {
    return request(app.getHttpServer()).get("/auth/google/callback").expect(404);
  });

  it("POST /auth/google/exchange → 404", () => {
    return request(app.getHttpServer())
      .post("/auth/google/exchange")
      .send({ code: "x" })
      .expect(404);
  });
});
