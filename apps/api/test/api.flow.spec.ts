import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { DbService } from "../src/db";
import { ProgressController } from "../src/progress/progress.controller";
import { ProgressService } from "../src/progress/progress.service";
import { TrackerController } from "../src/tracker/tracker.controller";
import { TrackerService } from "../src/tracker/tracker.service";

/** Fake DbService in-memory — tidak butuh PostgreSQL sungguhan. */
class FakeDb {
  users: Array<Record<string, unknown>> = [];
  progress: Array<Record<string, unknown>> = [];
  trackers: Array<Record<string, unknown>> = [];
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
  async progressByUserId(userId: string) {
    return this.progress.find((p) => p.user_id === userId);
  }
  async upsertProgress(userId: string, data: unknown) {
    let p = this.progress.find((x) => x.user_id === userId);
    const now = new Date();
    if (!p) {
      p = { user_id: userId, data, updated_at: now };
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
}

describe("API alur akun & progres (fake DB)", () => {
  let app: INestApplication;
  let fake: FakeDb;
  let token = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";
    fake = new FakeDb();
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController, ProgressController, TrackerController],
      providers: [
        AuthService,
        ProgressService,
        TrackerService,
        JwtAuthGuard,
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
});
