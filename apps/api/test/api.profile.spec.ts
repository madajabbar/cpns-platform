import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { ProfileController } from "../src/auth/profile.controller";
import { DbService } from "../src/db";
import { FakeRateStore } from "./helpers";
import { AuthRateLimiter, RATE_STORE } from "../src/auth/auth-rate-limiter";
import { TurnstileClient } from "../src/auth/turnstile.client";

/**
 * Fake DbService in-memory untuk /me/profile — tanpa PostgreSQL sungguhan.
 */
class FakeDb {
  users: Array<Record<string, unknown>> = [];
  progress: Array<Record<string, unknown>> = [];
  lb: Array<Record<string, unknown>> = [];
  idSeq = 0;

  async userByEmail(email: string) {
    return this.users.find((u) => u.email === email);
  }
  async createUser(u: { email: string; passwordHash: string; nama?: string; jenjang?: string; prodiId?: string; googleSub?: string }) {
    const row = {
      id: String(++this.idSeq),
      email: u.email,
      password_hash: u.passwordHash,
      google_sub: u.googleSub ?? null,
      nama: u.nama ?? null,
      jenjang: u.jenjang ?? null,
      prodi_id: u.prodiId ?? null,
      created_at: new Date(),
    };
    this.users.push(row);
    return row;
  }
  async userById(id: string) {
    return this.users.find((u) => u.id === id);
  }
  async updateUserNama(id: string, nama: string) {
    const u = this.users.find((x) => x.id === id);
    if (!u) return undefined;
    u.nama = nama;
    return u;
  }
  async progressRowsByUserId(userId: string) {
    return this.progress
      .filter((p) => p.user_id === userId)
      .map((p) => ({ track: p.track as string, data: p.data }));
  }
  async upsertProgress(userId: string, track: string, data: unknown) {
    let p = this.progress.find((x) => x.user_id === userId && x.track === track);
    const now = new Date();
    if (!p) {
      p = { user_id: userId, track, data, updated_at: now };
      this.progress.push(p);
    } else {
      p.data = data;
      p.updated_at = now;
    }
    return p;
  }
  async setLeaderboardNama(userId: string, nama: string | null) {
    for (const r of this.lb) {
      if (r.user_id === userId) r.nama = nama;
    }
  }
  async leaderboardByUserId(userId: string, track: string) {
    return this.lb.find((x) => x.user_id === userId && x.track === track);
  }
}

describe("API profil akun /me/profile (fake DB)", () => {
  let app: INestApplication;
  let fake: FakeDb;
  let token = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = "***";
    fake = new FakeDb();
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController, ProfileController],
      providers: [
        AuthService,
        JwtAuthGuard,
        AuthRateLimiter,
        TurnstileClient,
        { provide: RATE_STORE, useValue: new FakeRateStore() },
        { provide: DbService, useValue: fake },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.JWT_SECRET;
  });

  it("register → token dipakai sebagai sesi", async () => {
    const res = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "profil@example.com", password: "rahasia123", nama: "Pejuang" })
      .expect(201);
    token = res.body.token;
    expect(res.body.user.nama).toBe("Pejuang");
  });

  it("GET /me/profile tanpa token → 401", () => {
    return request(app.getHttpServer()).get("/me/profile").expect(401);
  });

  it("GET /me/profile → identitas + metode email", async () => {
    const res = await request(app.getHttpServer())
      .get("/me/profile")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(res.body.email).toBe("profil@example.com");
    expect(res.body.method).toBe("email");
    expect(res.body.createdAt).toBeTruthy();
  });

  it("PATCH /me/profile {nama} → nama ter-update + cascade ke progres & leaderboard", async () => {
    // siapkan blob progres server (cpns + utbk) untuk diuji cascade nama
    await fake.upsertProgress("1", "cpns", { name: "Pejuang", xp: 120, streak: 1 });
    await fake.upsertProgress("1", "utbk", { name: "Pejuang", xp: 40 });

    const res = await request(app.getHttpServer())
      .patch("/me/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ nama: "  Sang Pejuang Baru  " })
      .expect(200);
    expect(res.body.nama).toBe("Sang Pejuang Baru");

    const cpns = fake.progress.find((p) => p.track === "cpns");
    expect((cpns?.data as { name: string }).name).toBe("Sang Pejuang Baru");
    const utbk = fake.progress.find((p) => p.track === "utbk");
    expect((utbk?.data as { name: string }).name).toBe("Sang Pejuang Baru");
  });

  it("PATCH /me/profile nama kosong → 400", () => {
    return request(app.getHttpServer())
      .patch("/me/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ nama: "   " })
      .expect(400);
  });

  it("PATCH /me/profile nama non-string → 400", () => {
    return request(app.getHttpServer())
      .patch("/me/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ nama: 123 })
      .expect(400);
  });

  it("PATCH /me/profile nama terlalu panjang → 400", () => {
    return request(app.getHttpServer())
      .patch("/me/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ nama: "x".repeat(41) })
      .expect(400);
  });

  it("GET /me/profile dengan token invalid → 401", () => {
    return request(app.getHttpServer())
      .get("/me/profile")
      .set("Authorization", "Bearer tokentidakvalid")
      .expect(401);
  });
});
