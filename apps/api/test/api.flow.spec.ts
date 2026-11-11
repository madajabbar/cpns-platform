import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { DbService } from "../src/db";
import { FakeRateStore } from "./helpers";
import { AuthRateLimiter, RATE_STORE } from "../src/auth/auth-rate-limiter";
import { TurnstileClient } from "../src/auth/turnstile.client";
import { LeaderboardController } from "../src/leaderboard/leaderboard.controller";
import { MeLeaderboardController } from "../src/leaderboard/me-leaderboard.controller";
import { LeaderboardService } from "../src/leaderboard/leaderboard.service";
import { ProgressController } from "../src/progress/progress.controller";
import { ProgressService } from "../src/progress/progress.service";
import { TrackerController } from "../src/tracker/tracker.controller";
import { TrackerService } from "../src/tracker/tracker.service";

/** Fake DbService in-memory — tidak butuh PostgreSQL sungguhan. */
class FakeDb {
  users: Array<Record<string, unknown>> = [];
  progress: Array<Record<string, unknown>> = [];
  trackers: Array<Record<string, unknown>> = [];
  lb: Array<Record<string, unknown>> = [];
  idSeq = 0;

  async userByEmail(email: string) {
    return this.users.find((u) => u.email === email);
  }
  async createUser(u: { email: string; passwordHash: string; nama?: string; jenjang?: string; prodiId?: string }) {
    const row = {
      id: String(++this.idSeq),
      email: u.email,
      password_hash: u.passwordHash,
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
  async progressByUserId(userId: string, track: string) {
    return this.progress.find((p) => p.user_id === userId && p.track === track);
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
  async trackerList(userId: string) {
    return this.trackers.filter((t) => t.user_id === userId);
  }
  async trackerById(userId: string, id: string) {
    return this.trackers.find((t) => t.user_id === userId && t.id === id);
  }
  async trackerCount(userId: string) {
    return this.trackers.filter((t) => t.user_id === userId).length;
  }
  async trackerInsert(t: { id: string; userId: string; formasiId: string; status: string; snapshot: unknown }) {
    const row = {
      id: t.id,
      user_id: t.userId,
      formasi_id: t.formasiId,
      status: t.status,
      snapshot: t.snapshot,
      saved_at: new Date(),
    };
    this.trackers.push(row);
    return row;
  }
  async trackerUpdateStatus(userId: string, id: string, status: string) {
    const t = this.trackers.find((x) => x.user_id === userId && x.id === id);
    if (!t) return undefined;
    t.status = status;
    return t;
  }
  async trackerDelete(userId: string, id: string) {
    const i = this.trackers.findIndex((x) => x.user_id === userId && x.id === id);
    if (i < 0) return false;
    this.trackers.splice(i, 1);
    return true;
  }
  async leaderboardUpsert(entry: { userId: string; track: string; nama: string | null; xp: number; level: number; bossScore: number }) {
    const now = new Date();
    const existing = this.lb.find((x) => x.user_id === entry.userId && x.track === entry.track);
    if (!existing) {
      const row = {
        user_id: entry.userId,
        track: entry.track,
        nama: entry.nama,
        xp: entry.xp,
        level: entry.level,
        boss_score: entry.bossScore,
        visible: true,
        updated_at: now,
      };
      this.lb.push(row);
      return row;
    }
    Object.assign(existing, {
      nama: entry.nama,
      xp: entry.xp,
      level: entry.level,
      boss_score: Math.max(existing.boss_score as number, entry.bossScore),
      updated_at: now,
    });
    return existing;
  }
  async leaderboardList(limit: number, track: string) {
    return this.lb
      .filter((x) => x.visible && x.track === track)
      .sort((a, b) => (b.xp as number) - (a.xp as number))
      .slice(0, limit);
  }
  async leaderboardByUserId(userId: string, track: string) {
    return this.lb.find((x) => x.user_id === userId && x.track === track);
  }
  async setLeaderboardVisible(userId: string, track: string, visible: boolean) {
    const row = this.lb.find((x) => x.user_id === userId && x.track === track);
    if (!row) return undefined;
    row.visible = visible;
    row.updated_at = new Date();
    return row;
  }
}

describe("API alur akun & progres (fake DB)", () => {
  let app: INestApplication;
  let fake: FakeDb;
  let token = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";
    fake = new FakeDb();
    const moduleRef = await Test.createTestingModule({
      controllers: [
        AuthController,
        ProgressController,
        TrackerController,
        LeaderboardController,
        MeLeaderboardController,
      ],
      providers: [
        AuthService,
        ProgressService,
        TrackerService,
        LeaderboardService,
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

  describe("auth", () => {
    it("register berhasil → token + user lowercase", async () => {
      const res = await request(app.getHttpServer())
        .post("/auth/register")
        .send({ email: "UJI@Example.com", password: "rahasia123", nama: "Pejuang" })
        .expect(201);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.email).toBe("uji@example.com");
      expect(res.body.user.nama).toBe("Pejuang");
      token = res.body.token;
    });

    it("register email duplikat → 409", () => {
      return request(app.getHttpServer())
        .post("/auth/register")
        .send({ email: "uji@example.com", password: "rahasia123" })
        .expect(409);
    });

    it("register email invalid → 400", () => {
      return request(app.getHttpServer())
        .post("/auth/register")
        .send({ email: "bukan-email", password: "rahasia123" })
        .expect(400);
    });

    it("register password pendek → 400", () => {
      return request(app.getHttpServer())
        .post("/auth/register")
        .send({ email: "a@b.co", password: "pendek" })
        .expect(400);
    });

    it("login benar → 200 token", async () => {
      const res = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "uji@example.com", password: "rahasia123" })
        .expect(200);
      expect(res.body.token).toBeTruthy();
    });

    it("login salah password → 401", () => {
      return request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "uji@example.com", password: "salahpassword" })
        .expect(401);
    });

    it("GET /auth/me tanpa token → 401", () => {
      return request(app.getHttpServer()).get("/auth/me").expect(401);
    });

    it("GET /auth/me dengan token → data user", async () => {
      const res = await request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
      expect(res.body.email).toBe("uji@example.com");
    });
  });

  describe("progres", () => {
    it("GET /me/progress tanpa token → 401", () => {
      return request(app.getHttpServer()).get("/me/progress").expect(401);
    });

    it("GET /me/progress kosong → 404", () => {
      return request(app.getHttpServer())
        .get("/me/progress")
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });

    it("PUT lalu GET /me/progress → blob tersimpan", async () => {
      const payload = { name: "Pejuang", xp: 120, streak: 2, wrongIds: [] };
      const put = await request(app.getHttpServer())
        .put("/me/progress")
        .set("Authorization", `Bearer ${token}`)
        .send(payload)
        .expect(200);
      expect(put.body.data).toEqual(payload);
      expect(put.body.updatedAt).toBeTruthy();

      const got = await request(app.getHttpServer())
        .get("/me/progress")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
      expect(got.body.data).toEqual(payload);
    });
  });

  describe("tracker", () => {
    it("POST f1 → 201; duplikat f1 → 409", async () => {
      const res = await request(app.getHttpServer())
        .post("/me/tracker")
        .set("Authorization", `Bearer ${token}`)
        .send({ formasi_id: "f1", status: "Belum dilamar", snapshot: { jabatan: "f1" } })
        .expect(201);
      expect(res.body.id).toBe("f1");

      await request(app.getHttpServer())
        .post("/me/tracker")
        .set("Authorization", `Bearer ${token}`)
        .send({ formasi_id: "f1", snapshot: {} })
        .expect(409);
    });

    it("POST f2,f3 → 201; ke-4 → 400 (maks 3)", async () => {
      for (const id of ["f2", "f3"]) {
        await request(app.getHttpServer())
          .post("/me/tracker")
          .set("Authorization", `Bearer ${token}`)
          .send({ formasi_id: id, status: "Belum dilamar", snapshot: { jabatan: id } })
          .expect(201);
      }
      await request(app.getHttpServer())
        .post("/me/tracker")
        .set("Authorization", `Bearer ${token}`)
        .send({ formasi_id: "f4", snapshot: { jabatan: "f4" } })
        .expect(400);
    });

    it("PATCH status → berubah; status invalid → 400", async () => {
      const res = await request(app.getHttpServer())
        .patch("/me/tracker/f1")
        .set("Authorization", `Bearer ${token}`)
        .send({ status: "SKD" })
        .expect(200);
      expect(res.body.status).toBe("SKD");

      await request(app.getHttpServer())
        .patch("/me/tracker/f1")
        .set("Authorization", `Bearer ${token}`)
        .send({ status: "Nonsens" })
        .expect(400);
    });

    it("GET list = 3, cek status ter-update", async () => {
      const res = await request(app.getHttpServer())
        .get("/me/tracker")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
      expect(res.body).toHaveLength(3);
      expect(res.body[0].status).toBe("SKD");
    });

    it("DELETE f1 → 204, lalu list = 2", async () => {
      await request(app.getHttpServer())
        .delete("/me/tracker/f1")
        .set("Authorization", `Bearer ${token}`)
        .expect(204);
      const res = await request(app.getHttpServer())
        .get("/me/tracker")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
      expect(res.body).toHaveLength(2);
    });

    it("DELETE yang tak ada → 404", () => {
      return request(app.getHttpServer())
        .delete("/me/tracker/tidak-ada")
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("leaderboard", () => {
    let token2 = "";

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post("/auth/register")
        .send({ email: "lb2@example.com", password: "rahasia123", nama: "Petarung" })
        .expect(201);
      token2 = res.body.token;
    });

    it("PUT progres → baris leaderboard dibuat (visible default true)", async () => {
      const payload = {
        name: "Pejuang",
        xp: 220,
        streak: 3,
        wrongIds: [],
        lastBoss: {
          subtes: [
            { subtes: "TWK", skor: 70 },
            { subtes: "TIU", skor: 85 },
            { subtes: "TKP", skor: 170 },
          ],
        },
      };
      await request(app.getHttpServer())
        .put("/me/progress")
        .set("Authorization", `Bearer ${token}`)
        .send(payload)
        .expect(200);

      const me = await request(app.getHttpServer())
        .get("/me/leaderboard")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
      expect(me.body.userId).toBeTruthy();
      expect(me.body.xp).toBe(220);
      expect(me.body.level).toBe(3); // floor(220/100)+1
      expect(me.body.bossScore).toBe(325); // 70+85+170
      expect(me.body.visible).toBe(true);
    });

    it("PUT progres skor bos lebih rendah → tidak menurunkan (simpan terbaik)", async () => {
      await request(app.getHttpServer())
        .put("/me/progress")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Pejuang",
          xp: 220,
          streak: 3,
          wrongIds: [],
          lastBoss: {
            subtes: [
              { subtes: "TWK", skor: 30 },
              { subtes: "TIU", skor: 40 },
              { subtes: "TKP", skor: 60 },
            ],
          },
        })
        .expect(200);

      const me = await request(app.getHttpServer())
        .get("/me/leaderboard")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
      expect(me.body.bossScore).toBe(325); // tetap skor terbaik, bukan yang terakhir
    });

    it("GET /leaderboard publik → urut xp desc, tanpa PII", async () => {
      await request(app.getHttpServer())
        .put("/me/progress")
        .set("Authorization", `Bearer ${token2}`)
        .send({ name: "Petarung", xp: 500, streak: 0, wrongIds: [] })
        .expect(200);

      const res = await request(app.getHttpServer())
        .get("/leaderboard?limit=50")
        .expect(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].xp).toBe(500);
      expect(res.body[0].nama).toBe("Petarung");
      expect(JSON.stringify(res.body)).not.toContain("email");
      expect(res.body[0]).not.toHaveProperty("email");
      expect(res.body[0]).toHaveProperty("bossScore");
    });

    it("GET /leaderboard tanpa token & tanpa limit → tetap 200", async () => {
      const res = await request(app.getHttpServer()).get("/leaderboard").expect(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("PATCH /me/leaderboard tanpa token → 401", () => {
      return request(app.getHttpServer())
        .patch("/me/leaderboard")
        .send({ visible: false })
        .expect(401);
    });

    it("PATCH visible bukan boolean → 400", () => {
      return request(app.getHttpServer())
        .patch("/me/leaderboard")
        .set("Authorization", `Bearer ${token2}`)
        .send({ visible: "yes" })
        .expect(400);
    });

    it("PATCH opt-out → hilang dari papan; balik true → muncul", async () => {
      await request(app.getHttpServer())
        .patch("/me/leaderboard")
        .set("Authorization", `Bearer ${token2}`)
        .send({ visible: false })
        .expect(200);

      let res = await request(app.getHttpServer()).get("/leaderboard").expect(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].nama).toBe("Pejuang");

      await request(app.getHttpServer())
        .patch("/me/leaderboard")
        .set("Authorization", `Bearer ${token2}`)
        .send({ visible: true })
        .expect(200);
      res = await request(app.getHttpServer()).get("/leaderboard").expect(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].nama).toBe("Petarung");
    });

    it("D-SIT-5: opt-out langsung menyembunyikan & persisten lintas reload/perangkat", async () => {
      const reg = await request(app.getHttpServer())
        .post("/auth/register")
        .send({ email: "sit5@example.com", password: "rahasia123", nama: "QA SIT B" })
        .expect(201);
      const t5 = reg.body.token;

      // dup baris leaderboard (muncul di papan publik).
      await request(app.getHttpServer())
        .put("/me/progress")
        .set("Authorization", `Bearer ${t5}`)
        .send({ name: "QA SIT B", xp: 777, streak: 0, wrongIds: [] })
        .expect(200);
      const before = await request(app.getHttpServer()).get("/leaderboard?limit=50").expect(200);
      expect(before.body.some((r: { nama: string | null }) => r.nama === "QA SIT B")).toBe(true);

      // matikan (checkbox OFF).
      await request(app.getHttpServer())
        .patch("/me/leaderboard")
        .set("Authorization", `Bearer ${t5}`)
        .send({ visible: false })
        .expect(200);

      // SEGERA hilang dari GET /leaderboard publik (sesi sama).
      const afterOff = await request(app.getHttpServer()).get("/leaderboard?limit=50").expect(200);
      expect(afterOff.body.some((r: { nama: string | null }) => r.nama === "QA SIT B")).toBe(false);

      // "reload"/perangkat baru: sumber kebenaran server → tetap OFF.
      const mineReload = await request(app.getHttpServer())
        .get("/me/leaderboard")
        .set("Authorization", `Bearer ${t5}`)
        .expect(200);
      expect(mineReload.body.visible).toBe(false);
      const afterReload = await request(app.getHttpServer()).get("/leaderboard?limit=50").expect(200);
      expect(afterReload.body.some((r: { nama: string | null }) => r.nama === "QA SIT B")).toBe(false);

      // menyalakan lagi → tampil kembali.
      await request(app.getHttpServer())
        .patch("/me/leaderboard")
        .set("Authorization", `Bearer ${t5}`)
        .send({ visible: true })
        .expect(200);
      const backOn = await request(app.getHttpServer()).get("/leaderboard?limit=50").expect(200);
      expect(backOn.body.some((r: { nama: string | null }) => r.nama === "QA SIT B")).toBe(true);
    });
  });

  describe("Dunia/track migrasi", () => {
    let tToken = "";
    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post("/auth/register")
        .send({ email: "track@example.com", password: "rahasia123", nama: "Track" })
        .expect(201);
      tToken = res.body.token;
    });

    it("payload lama (tanpa ?track) terbaca sebagai track cpns", async () => {
      const payload = { name: "Track", xp: 55, streak: 1, wrongIds: [] };
      await request(app.getHttpServer())
        .put("/me/progress")
        .set("Authorization", `Bearer ${tToken}`)
        .send(payload)
        .expect(200);

      const gotDefault = await request(app.getHttpServer())
        .get("/me/progress")
        .set("Authorization", `Bearer ${tToken}`)
        .expect(200);
      expect(gotDefault.body.data).toEqual(payload);

      const gotCpns = await request(app.getHttpServer())
        .get("/me/progress?track=cpns")
        .set("Authorization", `Bearer ${tToken}`)
        .expect(200);
      expect(gotCpns.body.data).toEqual(payload);
    });

    it("tulis dengan ?track=cpns → terbaca kembali", async () => {
      const payload = { name: "Track", xp: 80, streak: 3, wrongIds: ["q1"] };
      await request(app.getHttpServer())
        .put("/me/progress?track=cpns")
        .set("Authorization", `Bearer ${tToken}`)
        .send(payload)
        .expect(200);
      const got = await request(app.getHttpServer())
        .get("/me/progress?track=cpns")
        .set("Authorization", `Bearer ${tToken}`)
        .expect(200);
      expect(got.body.data.xp).toBe(80);
    });

    it("track tidak terdaftar → 400", async () => {
      return request(app.getHttpServer())
        .put("/me/progress?track=bogus")
        .set("Authorization", `Bearer ${tToken}`)
        .send({ name: "X" })
        .expect(400);
    });

    it("leaderboard default (tanpa ?track) tetap berfungsi", async () => {
      await request(app.getHttpServer())
        .put("/me/progress?track=cpns")
        .set("Authorization", `Bearer ${tToken}`)
        .send({
          name: "Track",
          xp: 120,
          streak: 1,
          lastBoss: { subtes: [{ skor: 70 }, { skor: 85 }, { skor: 170 }] },
          wrongIds: [],
        })
        .expect(200);
      const lb = await request(app.getHttpServer())
        .get("/leaderboard?limit=50")
        .expect(200);
      expect(Array.isArray(lb.body)).toBe(true);
      expect(
        lb.body.some(
          (r: { nama: string | null; xp: number }) =>
            r.nama === "Track" && r.xp === 120,
        ),
      ).toBe(true);
    });
  });
});
