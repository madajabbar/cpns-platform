import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { BattleController } from "../src/battle/battle.controller";
import { BattleService } from "../src/battle/battle.service";
import { DbService, jakartaDayKey } from "../src/db";
import { FakeRateStore } from "./helpers";
import { AuthRateLimiter, RATE_STORE } from "../src/auth/auth-rate-limiter";
import { TurnstileClient } from "../src/auth/turnstile.client";
import { DuitkuClient } from "../src/payments/duitku.client";
import { PaymentsController } from "../src/payments/payments.controller";
import { PaymentsService, SEASON_JENIS, SOURCE_DUITKU } from "../src/payments/payments.service";
import { allQuestions } from "../src/battle/questions.data";

/**
 * Simulasi SERVER sebagai sumber kebenaran kuota/entitlement.
 * Manipulasi localStorage klien TIDAK pernah mencapai sini.
 */
class FakeDb {
  users: Array<Record<string, unknown>> = [];
  entitlements: Array<Record<string, unknown>> = [];
  quota = new Map<string, number>(); // key `${userId}|${track}|${day}` (sessions_used)
  bonus = new Map<string, number>(); // key sama (sessions_bonus)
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
  async quotaSessionsUsed(userId: string, track: string, day: string): Promise<number> {
    return this.quota.get(`${userId}|${track}|${day}`) ?? 0;
  }
  async quotaBonus(userId: string, track: string, day: string): Promise<number> {
    return this.bonus.get(`${userId}|${track}|${day}`) ?? 0;
  }
  async quotaAddSession(userId: string, track: string, day: string, n = 1): Promise<number> {
    const key = `${userId}|${track}|${day}`;
    const next = (this.quota.get(key) ?? 0) + n;
    this.quota.set(key, next);
    return next;
  }
  async quotaAddBonus(userId: string, track: string, day: string, n = 1): Promise<number> {
    const key = `${userId}|${track}|${day}`;
    const next = (this.bonus.get(key) ?? 0) + n;
    this.bonus.set(key, next);
    return next;
  }
}

// D-SIT-7: payload serve tidak boleh memuat skor opsi (kunci) maupun kunci/pembahasan.
function expectNoSkorLeak(qs: Array<Record<string, unknown>>) {
  for (const q of qs) {
    expect(q).not.toHaveProperty('kunci_jawaban');
    expect(q).not.toHaveProperty('pembahasan');
    expect(Array.isArray(q.opsi)).toBe(true);
    for (const o of q.opsi as Array<Record<string, unknown>>) {
      expect(o).not.toHaveProperty('skor');
      expect(typeof o.teks).toBe('string');
      expect(typeof o.kunci).toBe('string');
    }
  }
}

class FakeDuitku {
  async inquiry() {
    return { paymentUrl: "https://pay.test/pv", statusCode: "00" };
  }
}

function dayKey(d = new Date()): string {
  return jakartaDayKey(d);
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
        AuthRateLimiter,
        TurnstileClient,
        { provide: RATE_STORE, useValue: new FakeRateStore() },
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
  it("drill tetap terlayani walau kuota server sudah habis (gerbang dicabut)", async () => {
    // Server menganggap kuota hari ini seluruhnya terpakai — tapi gerbang kuota
    // sudah dicabut, jadi bukan lagi penghalang.
    fake.quota.set(`${userId}|cpns|${dayKey()}`, 10);
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "drill", subtes: "TIU" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("try out #2 (gated) terbuka untuk semua akun (gerbang dicabut)", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "boss", tryout: "2" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("remedial minta q gated terbuka untuk semua akun (gerbang dicabut)", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "remedial", qids: "TO2-TWK01" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // ── REGRESI ALUR SAH ──────────────────────────────────────────
  it("drill kuota tersisa -> soal terlayani & TANPA kunci jawaban/pembahasan", async () => {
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
    expectNoSkorLeak(qs);
    for (const q of qs) {
      expect(q).not.toHaveProperty("kunci_jawaban");
      expect(q).not.toHaveProperty("pembahasan");
      expect(typeof q.pertanyaan).toBe("string");
      expect(Array.isArray(q.opsi)).toBe(true);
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
    expectNoSkorLeak(qs);
    for (const q of qs) {
      // Try Out bundel besar — tidak boleh membocorkan kunci ke browser.
      expect(q).not.toHaveProperty("kunci_jawaban");
      expect(q).not.toHaveProperty("pembahasan");
    }
  });

  it("try out #4 CPNS terlayani 110 soal TO4 tanpa bocor kunci/pembahasan/skor", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "boss", tryout: "4" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(qs.length).toBe(110);
    expect(qs.every((q) => String(q.id).startsWith("TO4-"))).toBe(true);
    const perSubtes: Record<string, number> = {};
    for (const q of qs) perSubtes[String(q.subtes)] = (perSubtes[String(q.subtes)] ?? 0) + 1;
    expect(perSubtes).toEqual({ TWK: 30, TIU: 35, TKP: 45 });
    expectNoSkorLeak(qs);
  });

  it("try out #3 tidak terlayani (TO3 belum layak) — jatuh ke Try Out #1", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "boss", tryout: "3" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(qs.length).toBe(110);
    expect(qs.some((q) => String(q.id).startsWith("TO3-"))).toBe(false);
    expect(qs.every((q) => String(q.id).startsWith("TO1-"))).toBe(true);
    expectNoSkorLeak(qs);
  });

  it("check jawaban soal Try Out #4 dinilai dari kunci server", async () => {
    const q = allQuestions("cpns").find((x) => x.id === "TO4-TWK01")!;
    const res = await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: q.id, kunci: q.kunci_jawaban })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(res.body.benar).toBe(true);
    expect(res.body.skor).toBe(5);
    expect(res.body.kunci_jawaban).toBe(q.kunci_jawaban);
  });

  it("tanpa auth -> 401", async () => {
    await request(app.getHttpServer()).get("/battle/questions").query({ mode: "drill" }).expect(401);
  });

  it("remedial ids sah (non-gated) -> soal terlayani tanpa skor opsi", async () => {
    const ids = allQuestions("cpns")
      .filter((q) => !q.id.startsWith("TO2-"))
      .slice(0, 3)
      .map((q) => q.id);
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "remedial", qids: ids.join(",") })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(qs.length).toBe(ids.length);
    expectNoSkorLeak(qs);
  });

  it("utbk: drill subtes PU terlayani tanpa skor opsi (track kedua)", async () => {
    fake.quota.set(`${userId}|utbk|${dayKey()}`, 0);
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "drill", subtes: "PU", track: "utbk" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(qs.length).toBeGreaterThan(0);
    expectNoSkorLeak(qs);
  });

  it("utbk: bos tryout=3 menyajikan 155 soal T3-* urut subtes tanpa kunci/pembahasan/skor", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "boss", tryout: "3", track: "utbk" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(qs.length).toBe(155);
    expectNoSkorLeak(qs);
    for (const q of qs) {
      expect(String(q.id)).toMatch(/^T3-/);
      expect(q).not.toHaveProperty("kunci_jawaban");
      expect(q).not.toHaveProperty("pembahasan");
    }
    const counts: Record<string, number> = {};
    for (const q of qs) counts[String(q.subtes)] = (counts[String(q.subtes)] ?? 0) + 1;
    expect(counts).toEqual({ PU: 30, PPU: 20, PBM: 20, PK: 15, LBI: 30, LBIng: 20, PM: 20 });
    const order = [...new Set(qs.map((q) => String(q.subtes)))];
    expect(order).toEqual(["PU", "PPU", "PBM", "PK", "LBI", "LBIng", "PM"]);
  });

  it("cpns: bos tryout=3 tidak menyajikan set kosong (jatuh ke Try Out #1)", async () => {
    const res = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "boss", tryout: "3", track: "cpns" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = res.body as Array<Record<string, unknown>>;
    expect(qs.length).toBe(110);
    expectNoSkorLeak(qs);
  });

  // ── POST /battle/check (sumber kebenaran per-jawaban) ───────
  it("check tanpa auth -> 401", async () => {
    await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: "X", kunci: "A" })
      .expect(401);
  });

  it("PG: jawaban benar/salah dinilai tepat; respons hanya memuat kunci soal tsb", async () => {
    fake.quota.set(`${userId}|cpns|${dayKey()}`, 0);
    const served = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "drill", subtes: "TIU" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = served.body as Array<Record<string, unknown>>;
    expect(qs.length).toBeGreaterThan(0);
    const q = qs[0];
    const full = allQuestions("cpns").find((x) => x.id === q.id)!;
    const wrongKey = full.opsi.find((o) => o.kunci !== full.kunci_jawaban)!.kunci;

    const okRes = await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: q.id, kunci: full.kunci_jawaban })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(okRes.body.benar).toBe(true);
    expect(okRes.body.kunci_jawaban).toBe(full.kunci_jawaban);
    expect(okRes.body.pembahasan).toBe(full.pembahasan);
    expect(okRes.body.skor_maksimal).toBe(5);
    // TIDAK membocorkan kunci soal lain.
    expect(okRes.body.kunci_jawaban).not.toBe(wrongKey);

    const badRes = await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: q.id, kunci: wrongKey })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(badRes.body.benar).toBe(false);
  });

  it("TKP: skor opsi terpilih + skor maksimal disertakan", async () => {
    fake.quota.set(`${userId}|cpns|${dayKey()}`, 0);
    const served = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "drill", subtes: "TKP" })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const qs = served.body as Array<Record<string, unknown>>;
    expect(qs.length).toBeGreaterThan(0);
    const q = qs[0];
    const full = allQuestions("cpns").find((x) => x.id === q.id)!;
    const sorted = [...full.opsi].sort((a, b) => a.skor - b.skor);
    const best = sorted[sorted.length - 1];
    const worst = sorted[0];
    const maxSkor = Math.max(...full.opsi.map((o) => o.skor));

    const bestRes = await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: q.id, kunci: best.kunci })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(bestRes.body.benar).toBe(true);
    expect(bestRes.body.skor).toBe(maxSkor);
    expect(bestRes.body.skor_maksimal).toBe(maxSkor);

    const worstRes = await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: q.id, kunci: worst.kunci })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(worstRes.body.benar).toBe(false);
    expect(worstRes.body.skor).toBe(worst.skor);
    expect(typeof worstRes.body.skor).toBe("number");
  });

  it("check soal tidak dikenal -> 404", async () => {
    await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: "TIDAK-ADA", kunci: "A" })
      .set("Authorization", `Bearer ${token}`)
      .expect(404);
  });

  it("check soal gated (Try Out #2) terbuka untuk semua akun (gerbang dicabut)", async () => {
    const gated = allQuestions("cpns").find((x) => x.id.startsWith("TO2-"));
    if (!gated) return;
    // User kedua tanpa entitlement — tetap bisa check soal gated.
    const reg2 = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "battle-check@example.com", password: "rahasia123" })
      .expect(201);
    const tok2 = reg2.body.token;
    await request(app.getHttpServer())
      .post("/battle/check")
      .send({ questionId: gated.id, kunci: "A" })
      .set("Authorization", `Bearer ${tok2}`)
      .expect(200);
  });

  // ── KUOTA SESI (PR-A): 3/hari/track, premium bebas, kamp gratis ──
  async function regFresh(email: string) {
    const r = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email, password: "rahasia123" })
      .expect(201);
    const u = fake.users.find((x) => x.email === email)!;
    return { token: r.body.token as string, userId: u.id as string };
  }

  it("kuota sesi tidak lagi membatasi — semua serve terbuka tanpa batas", async () => {
    const { token: t } = await regFresh("sesi@example.com");
    for (let i = 0; i < 6; i++) {
      const r = await request(app.getHttpServer())
        .get("/battle/questions")
        .query({ mode: "drill", subtes: "TIU" })
        .set("Authorization", `Bearer ${t}`)
        .expect(200);
      expect(r.body.length).toBeGreaterThan(0);
    }
  });

  it("premium: bebas kuota sesi (sesi tak dihitung)", async () => {
    const { token: t, userId: uid } = await regFresh("prem@example.com");
    const now = new Date();
    await fake.insertEntitlement({
      userId: uid,
      jenis: SEASON_JENIS,
      sumber: SOURCE_DUITKU,
      aktifDari: new Date(now.getTime() - 1000),
      aktifSampai: new Date(now.getTime() + 86400000),
    });
    for (let i = 0; i < 6; i++) {
      await request(app.getHttpServer())
        .get("/battle/questions")
        .query({ mode: "drill", subtes: "TIU" })
        .set("Authorization", `Bearer ${t}`)
        .expect(200);
    }
  });

  it("kamp perbaikan (remedial) gratis — tidak memakan kuota sesi", async () => {
    const { token: t } = await regFresh("rem@example.com");
    for (let i = 0; i < 3; i++) {
      await request(app.getHttpServer())
        .get("/battle/questions")
        .query({ mode: "drill", subtes: "TIU" })
        .set("Authorization", `Bearer ${t}`)
        .expect(200);
    }
    // kuota sudah habis, tapi remedial non-gated tetap terlayani
    const ids = allQuestions("cpns")
      .filter((q) => !q.id.startsWith("TO2-"))
      .slice(0, 3)
      .map((q) => q.id);
    const r = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "remedial", qids: ids.join(",") })
      .set("Authorization", `Bearer ${t}`)
      .expect(200);
    expect(r.body.length).toBe(ids.length);
  });

  it("iklan +1 sesi: endpoint grant tetap ada dan mengkredit sesi (bukan gerbang)", async () => {
    const { token: t } = await regFresh("ad@example.com");
    for (let i = 0; i < 5; i++) {
      await request(app.getHttpServer())
        .get("/battle/questions")
        .query({ mode: "drill", subtes: "TIU" })
        .set("Authorization", `Bearer ${t}`)
        .expect(200);
    }

    const g = await request(app.getHttpServer())
      .post("/me/entitlements/rewarded-ad")
      .set("Authorization", `Bearer ${t}`)
      .send({ track: "cpns" })
      .expect(201);
    expect(g.body.granted).toBe(true);
    expect(g.body.track).toBe("cpns");
    expect(g.body.creditedSessions).toBe(1);

    // Gerbang kuota sudah dicabut — serve tetap terbuka tanpa perlu grant.
    const again = await request(app.getHttpServer())
      .get("/battle/questions")
      .query({ mode: "drill", subtes: "TIU" })
      .set("Authorization", `Bearer ${t}`)
      .expect(200);
    expect(again.body.length).toBeGreaterThan(0);
  });
});
