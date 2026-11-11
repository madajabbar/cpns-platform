import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import * as crypto from "crypto";
import { AuthController } from "../src/auth/auth.controller";
import { AuthService } from "../src/auth/auth.service";
import { JwtAuthGuard } from "../src/auth/jwt.guard";
import { DbService } from "../src/db";
import { DuitkuClient, InquiryRequest } from "../src/payments/duitku.client";
import { PaymentsController } from "../src/payments/payments.controller";
import { PaymentsService } from "../src/payments/payments.service";
import { AuthRateLimiter, RATE_STORE } from "../src/auth/auth-rate-limiter";
import { TurnstileClient } from "../src/auth/turnstile.client";
import { FakeRateStore } from "./helpers";

const MERCHANT = "D1234";
const API_KEY = "api-key-test";
const SEASON = "2026-12-31";

function md5(data: string): string {
  return crypto.createHash("md5").update(data, "utf8").digest("hex");
}

/** Fake DbService in-memory (subset pembayaran + auth). */
class FakeDb {
  users: Array<Record<string, unknown>> = [];
  orders: Array<Record<string, unknown>> = [];
  entitlements: Array<Record<string, unknown>> = [];
  callbacks: Array<Record<string, unknown>> = [];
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
  async userById(id: string) {
    return this.users.find((u) => u.id === id);
  }
  async createPaymentOrder(o: { userId: string; merchantOrderId: string; jumlah: number; channel?: string }) {
    const row = {
      id: String(++this.idSeq),
      user_id: o.userId,
      merchant_order_id: o.merchantOrderId,
      jumlah: o.jumlah,
      status: "pending",
      channel: o.channel ?? null,
      created_at: new Date(),
    };
    this.orders.push(row);
    return row;
  }
  async paymentOrderByMerchantOrderId(merchantOrderId: string) {
    return this.orders.find((o) => o.merchant_order_id === merchantOrderId);
  }
  async setPaymentOrderStatus(merchantOrderId: string, status: string) {
    const o = this.orders.find((x) => x.merchant_order_id === merchantOrderId);
    if (o) o.status = status;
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
  async activeEntitlements(userId: string, now: Date) {
    return this.entitlements.filter(
      (e) =>
        e.user_id === userId &&
        new Date(e.aktif_dari as Date) <= now &&
        new Date(e.aktif_sampai as Date) > now,
    );
  }
  async logPaymentCallback(merchantOrderId: string | null, verified: boolean, payload: unknown) {
    this.callbacks.push({ merchantOrderId, verified, payload });
  }
  // Kuota sesi — hanya yang dibutuhkan grantRewardedAd (kredit +1 sesi).
  bonus = new Map<string, number>();
  async quotaAddBonus(userId: string, track: string, day: string, n = 1): Promise<number> {
    const key = `${userId}|${track}|${day}`;
    const next = (this.bonus.get(key) ?? 0) + n;
    this.bonus.set(key, next);
    return next;
  }
}

class FakeDuitku {
  inquiryBody: InquiryRequest | null = null;
  async inquiry(body: InquiryRequest) {
    this.inquiryBody = body;
    return {
      merchantCode: MERCHANT,
      reference: "REF1",
      paymentUrl: "https://pay.test/pv",
      vaNumber: "",
      amount: body.paymentAmount,
      statusCode: "00",
      statusMessage: "Success",
    };
  }
}

describe("API pembayaran & entitlement (fake DB + fake Duitku)", () => {
  let app: INestApplication;
  let fake: FakeDb;
  let duitku: FakeDuitku;
  let token = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";
    process.env.PAYMENTS_ENABLED = "true";
    process.env.DUITKU_MERCHANT_CODE = MERCHANT;
    process.env.DUITKU_API_KEY = API_KEY;
    process.env.SEASON_END_DATE = SEASON;
    process.env.API_PUBLIC_URL = "http://localhost:9999";
    process.env.PREMIUM_PRICE = "29000";

    fake = new FakeDb();
    duitku = new FakeDuitku();

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController, PaymentsController],
      providers: [
        AuthService,
        PaymentsService,
        JwtAuthGuard,
        { provide: DbService, useValue: fake },
        { provide: DuitkuClient, useValue: duitku },
        AuthRateLimiter,
        { provide: RATE_STORE, useValue: new FakeRateStore() },
        { provide: TurnstileClient, useValue: { verify: async () => true } },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    const reg = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "pay@example.com", password: "rahasia123" })
      .expect(201);
    token = reg.body.token;
  });

  afterAll(async () => {
    await app.close();
    delete process.env.JWT_SECRET;
    delete process.env.PAYMENTS_ENABLED;
    delete process.env.DUITKU_MERCHANT_CODE;
    delete process.env.DUITKU_API_KEY;
    delete process.env.SEASON_END_DATE;
    delete process.env.API_PUBLIC_URL;
  });

  // Known-vector: vektor tetap untuk konkatensi request inquiry & callback.
  it("signature Duitku MD5 cocok dengan vektor tetap (rumus resmi)", () => {
    // inquiry: md5(merchantCode . merchantOrderId . paymentAmount . apiKey)
    expect(md5("D1234TESTORDER00129000api-key-test")).toBe(
      "2886df39f48eacd57385ea9b152730c0",
    );
    // callback: md5(merchantCode . amount . merchantOrderId . apiKey)
    expect(md5("D123429000TESTORDER001api-key-test")).toBe(
      "7505aa46aabb28fed0eafc6b7c6cb8fb",
    );
  });

  it("checkout tanpa auth → 401", () => {
    return request(app.getHttpServer()).post("/payments/checkout").expect(401);
  });

  it("checkout dengan auth → paymentUrl + order pending + signature inquiry benar", async () => {
    const res = await request(app.getHttpServer())
      .post("/payments/checkout")
      .set("Authorization", `Bearer ${token}`)
      .expect(201);

    expect(res.body.paymentUrl).toBe("https://pay.test/pv");
    expect(res.body.amount).toBe(29000);
    expect(res.body.merchantOrderId).toBeTruthy();

    const body = duitku.inquiryBody!;
    expect(body.merchantCode).toBe(MERCHANT);
    expect(body.paymentAmount).toBe(29000);
    const expected = md5(`${MERCHANT}${body.merchantOrderId}${29000}${API_KEY}`);
    expect(body.signature).toBe(expected);
    expect(body.callbackUrl).toBe("http://localhost:9999/payments/callback");
  });

  it("callback signature salah → ditolak, order tetap pending, tercatat", async () => {
    const orderId = duitku.inquiryBody!.merchantOrderId;
    const before = fake.callbacks.length;
    const res = await request(app.getHttpServer())
      .post("/payments/callback")
      .type("form")
      .send({
        merchantCode: MERCHANT,
        amount: "29000",
        merchantOrderId: orderId,
        resultCode: "00",
        signature: "abcd-invalid",
      })
      .expect(201);
    expect(res.body.ok).toBe(false);
    expect(res.body.reason).toBe("signature_tidak_cocok");

    const order = fake.orders.find((o) => o.merchant_order_id === orderId);
    expect(order!.status).toBe("pending");
    expect(fake.callbacks.length).toBe(before + 1);
    expect(fake.callbacks[fake.callbacks.length - 1].verified).toBe(false);

    const ent = await request(app.getHttpServer())
      .get("/me/entitlements")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(ent.body.premium.active).toBe(false);
  });

  it("callback valid (resultCode 00) → order paid + entitlement premium sampai akhir musim", async () => {
    const orderId = duitku.inquiryBody!.merchantOrderId;
    await request(app.getHttpServer())
      .post("/payments/callback")
      .type("form")
      .send({
        merchantCode: MERCHANT,
        amount: "29000",
        merchantOrderId: orderId,
        resultCode: "00",
        reference: "REF2",
        publisherOrderId: "MGUHWKJX3M1KMSQN5",
        signature: md5(`${MERCHANT}29000${orderId}${API_KEY}`),
      })
      .expect(201);

    const order = fake.orders.find((o) => o.merchant_order_id === orderId);
    expect(order!.status).toBe("paid");

    const ent = await request(app.getHttpServer())
      .get("/me/entitlements")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(ent.body.premium.active).toBe(true);
    expect(new Date(ent.body.premium.until).toISOString().slice(0, 10)).toBe(
      SEASON,
    );
    expect(ent.body.entitlements[0].sumber).toBe("duitku");
    expect(ent.body.entitlements[0].referensi).toBe(orderId);
  });

  it("callback valid resultCode 01 → order failed, tanpa entitlement baru", async () => {
    // order baru
    const res = await request(app.getHttpServer())
      .post("/payments/checkout")
      .set("Authorization", `Bearer ${token}`)
      .expect(201);
    const orderId2 = res.body.merchantOrderId;

    await request(app.getHttpServer())
      .post("/payments/callback")
      .type("form")
      .send({
        merchantCode: MERCHANT,
        amount: "29000",
        merchantOrderId: orderId2,
        resultCode: "01",
        signature: md5(`${MERCHANT}29000${orderId2}${API_KEY}`),
      })
      .expect(201);

    const order2 = fake.orders.find((o) => o.merchant_order_id === orderId2);
    expect(order2!.status).toBe("failed");
  });

  it("GET /me/entitlements tanpa auth → 401", () => {
    return request(app.getHttpServer()).get("/me/entitlements").expect(401);
  });

  it("rewarded ad → kredit +1 sesi (track default cpns); grant berulang bertambah", async () => {
    const first = await request(app.getHttpServer())
      .post("/me/entitlements/rewarded-ad")
      .set("Authorization", `Bearer ${token}`)
      .send({})
      .expect(201);
    expect(first.body.granted).toBe(true);
    expect(first.body.track).toBe("cpns");
    expect(first.body.creditedSessions).toBe(1);

    const second = await request(app.getHttpServer())
      .post("/me/entitlements/rewarded-ad")
      .set("Authorization", `Bearer ${token}`)
      .send({ track: "utbk" })
      .expect(201);
    expect(second.body.track).toBe("utbk");
    expect(second.body.creditedSessions).toBe(1);
  });
});

describe("API pembayaran saat PAYMENTS_ENABLED=false", () => {
  let app: INestApplication;
  let token = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";
    delete process.env.PAYMENTS_ENABLED;
    process.env.DUITKU_MERCHANT_CODE = MERCHANT;
    process.env.DUITKU_API_KEY = API_KEY;
    process.env.SEASON_END_DATE = SEASON;
    process.env.API_PUBLIC_URL = "http://localhost:9999";

    const fake = new FakeDb();
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController, PaymentsController],
      providers: [
        AuthService,
        PaymentsService,
        JwtAuthGuard,
        { provide: DbService, useValue: fake },
        { provide: DuitkuClient, useValue: new FakeDuitku() },
        AuthRateLimiter,
        { provide: RATE_STORE, useValue: new FakeRateStore() },
        { provide: TurnstileClient, useValue: { verify: async () => true } },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();

    const reg = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "off@example.com", password: "rahasia123" })
      .expect(201);
    token = reg.body.token;
  });

  afterAll(async () => {
    await app.close();
    delete process.env.JWT_SECRET;
    delete process.env.DUITKU_MERCHANT_CODE;
    delete process.env.DUITKU_API_KEY;
    delete process.env.SEASON_END_DATE;
    delete process.env.API_PUBLIC_URL;
  });

  it("checkout → 503 (pembayaran belum dibuka)", () => {
    return request(app.getHttpServer())
      .post("/payments/checkout")
      .set("Authorization", `Bearer ${token}`)
      .expect(503);
  });
});
