import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { BattleController } from "../src/battle/battle.controller";
import { BattleService } from "../src/battle/battle.service";
import { DbService } from "../src/db";
import { DuitkuClient } from "../src/payments/duitku.client";
import { PaymentsController } from "../src/payments/payments.controller";
import { PaymentsService, SEASON_JENIS, SOURCE_DUITKU } from "../src/payments/payments.service";

/**
 * Simulasi SERVER sebagai sumber kebenaran kuota/entitlement.
 * Manipulasi localStorage klien TIDAK pernah mencapai sini.
 */
class FakeDb {
  users: Array<Record<string, unknown>> = [];
  entitlements: Array<Record<string, unknown>> = [];
  quota = new Map<string, number>(); // key `${userId}|${track}|${day}`
  idSeq = 0;

  async userByEmail(email: string) {
    return this.users.find((u) => u.email === email);
  }
  async createUser(u: { email: string; passwordHash: string }) {
    const row = {
      id: String(++this.idSeq),
      email: u.email,
      password_hash: u.passwordHash,
      nama: null,
      jenjang: null,
      prodi_id: null,
      created_at: new Date(),
    };
    this.users.push(row);
    return row;
  }
  async activeEntitlements(userId: string, now: Date) {
    return this.entitlements.filter(
      (e) =>
        e.user_id === userId &&
        new Date(e.aktif_dari as Date) <= now &&
        new Date(e.aktif_sampai as Date) > now,
    );
  }
  async insertEntitlement(e: { userId: string; jenis: string; sumber: string; aktifDari: Date; aktifSampai: Date; referensi?: string | null }) {
    const row = {
      id: String(++this.idSeq),
      user_id: e.userId,
      jenis: e.jenis,
      sumber: e.sumber,
      aktif_dari: e.aktifDari,
      aktif_sampai: e.aktifSampai,
      referensi: e.referensi ?? null,
      created_at: new Date(),
    };
    this.entitlements.push(row);
    return row;
  }
  async quotaDrillUsed(userId: string, track: string, day: string): Promise<number> {
    return this.quota.get(`${userId}|${track}|${day}`) ?? 0;
  }
  async quotaAddDrill(userId: string, track: string, day: string, n: number): Promise<number> {
    const key = `${userId}|${track}|${day}`;
    const cur = this.quota.get(key) ?? 0;
    const next = cur + n;
    this.quota.set(key, next);
    return next;
  }
}

class FakeDuitku {
  async inquiry() {
    return { paymentUrl: "https://pay.test/pv", statusCode: "00" };
  }
}

function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

describe("API battle gerbang server-side (kuota & entitlement)", () => {
  let app: INestApplication;
  let fake: FakeDb;
  let token = "";
  let userId = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";
    fake = new FakeDb();
    const duitku = new FakeDuitku();

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController, PaymentsController, BattleController],
      providers: [
        AuthService,
        PaymentsService,
        BattleService,
        JwtAuthGuard,
        { provide: DbService, useValue: fake },
        { provide: DuitkuClient, useValue: duitku },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    const reg = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "battle@example.com", password: "rahasia123" })
      .expect(201);
    token = reg.body.token;
    userId = fake.users[0].id as string;
  });

  afterAll(async () => {
    await app.close();
    delete process.env.JWT_SECRET;
  });

  // ── SERANGAN (D-SIT-6) ────────────────────────────────────────
  it("drill kuota habis & tanpa entitlement -> DITOLAK (403) walau klien manipulasi localStorage", async () => {
    // Server menganggap kuota hari ini seluruhnya terpakai (sumber kebenaran di server).
    fake.quota.set(`${userId}|cpns|${dayKey()}`, 10);
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "drill", subtes: "TIU" })
      .set("Authorization", `Bearer ${token}`)
      .expect(403);
    expect(res.body.message).toContain("Kuota");
  });

  it("try out #2 (gated) tanpa entitlement -> DITOLAK (403)", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "boss", tryout: "2" })
      .set("Authorization", `Bearer ${token}`)
      .expect(403);
    expect(res.body.message).toContain("Gerbang kedua");
  });

  it("remedial minta ` gated tanpa entitlement -> DITOLAK (403)", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "remedial", qids: "TO2-TWK01" })
      .set("Authorization", `Bearer ${token}`)
      .expect(403);
    expect(res.body.message).toContain("Gerbang kedua");
  });

  // ── REGRESI ALUR SAH ──────────────────────────────────────────
  it("drill kuota tersisa -> soal terlayani lengkap (kunci utk grading klien)", async () => {
    fake.quota.set(`${userId}|cpns|${dayKey()}`, 0);
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "drill", subtes: "TIU" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(Array.isArray(qs)).toBe(true);
    expect(qs.length).toBeGreaterThan(0);
    expect(qs.length).toBeLessThanOrEqual(10);
    for (const q of qs) {
      expect(typeof q.pertanyaan).toBe("string");
      expect(Array.isArray(q.opsi)).toBe(true);
      // Kunci dikirim: klien terautentikasi yang lolos gerbang perlu menilai.
      expect(typeof q.kunci_jawaban).toBe("string");
    }
  });

  it("enitlement aktif -> try out #2 terbuka", async () => {
    const now = new Date();
    await fake.insertEntitlement({
      userId,
      jenis: SEASON_JENIS,
      sumber: SOURCE_DUITKU,
      aktifDari: new Date(now.getTime() - 1000),
      aktifSampai: new Date(now.getTime() + 86400000),
    });
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "boss", tryout: "2" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      expect(typeof q.kunci_jawaban).toBe("string");
    }
  });

  it("tanpa auth -> 401", async () => {
    await request(app.getHttpServer()).get("/battle/questions").query({ mode: "drill" }).expect(401);
  });
});
