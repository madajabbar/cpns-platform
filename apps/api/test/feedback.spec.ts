import * as jwt from "jsonwebtoken";
import { FeedbackController } from "../src/feedback/feedback.controller";
import {
  FeedbackService,
  validateFeedback,
} from "../src/feedback/feedback.service";
import { MIGRATIONS } from "../src/db/migrations";

const USER_ID = "123e4567-e89b-12d3-a456-426614174000";

class FakeDb {
  rows: Array<Record<string, unknown>> = [];
  async userById(id: string) {
    return id === USER_ID ? { id: USER_ID } : undefined;
  }
  async insertFeedback(f: {
    userId: string | null;
    kategori: string;
    pesan: string;
    kontak: string | null;
  }) {
    const row = {
      id: `fb-${this.rows.length + 1}`,
      user_id: f.userId,
      kategori: f.kategori,
      pesan: f.pesan,
      kontak: f.kontak,
      created_at: new Date(),
    };
    this.rows.push(row);
    return row;
  }
}

class FakeStore {
  counts = new Map<string, number>();
  async incr(key: string) {
    const n = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, n);
    return n;
  }
  async get() { return null; }
  async set() {}
  async del() {}
  async ttl() { return -2; }
}

function setup() {
  const db = new FakeDb();
  const store = new FakeStore();
  const service = new FeedbackService(db as never, store as never);
  const controller = new FeedbackController(service, db as never);
  return { db, store, service, controller };
}

function req(headers: Record<string, string> = {}) {
  return { headers, socket: { remoteAddress: "203.0.113.9" } } as never;
}

describe("feedback (IOFI-20261220-05)", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-feedback";
    delete process.env.FEEDBACK_RATE_LIMIT;
  });

  it("validasi: kategori dinormalkan, pesan/kontak di-trim", () => {
    expect(
      validateFeedback({ kategori: " Bug ", pesan: "  tombol error  ", kontak: " a@b.id " }),
    ).toEqual({ kategori: "bug", pesan: "tombol error", kontak: "a@b.id" });
    expect(validateFeedback({ kategori: "saran", pesan: "bagus sekali" }).kontak).toBeNull();
  });

  it("validasi menolak kategori asing, pesan kosong/terlalu panjang, kontak kepanjangan", () => {
    expect(() => validateFeedback({ kategori: "spam", pesan: "halo dunia" })).toThrow();
    expect(() => validateFeedback({ kategori: "saran", pesan: "  " })).toThrow();
    expect(() => validateFeedback({ kategori: "saran", pesan: "x".repeat(2001) })).toThrow();
    expect(() =>
      validateFeedback({ kategori: "saran", pesan: "halo dunia", kontak: "x".repeat(201) }),
    ).toThrow();
  });

  it("tanpa login: tersimpan anonim user_id null", async () => {
    const { db, controller } = setup();
    const res = await controller.create(
      { kategori: "saran", pesan: "Tambah mode gelap dong" },
      req(),
    );
    expect(res.ok).toBe(true);
    expect(db.rows[0].user_id).toBeNull();
    expect(db.rows[0].kategori).toBe("saran");
  });

  it("login valid: dikaitkan user_id; token rusak jadi anonim", async () => {
    const { db, controller } = setup();
    const token = jwt.sign({ sub: USER_ID, email: "a@b.id" }, "test-secret-feedback");
    await controller.create(
      { kategori: "soal", pesan: "Soal TIU nomor 3 membingungkan" },
      req({ authorization: `Bearer ${token}` }),
    );
    expect(db.rows[0].user_id).toBe(USER_ID);
    await controller.create(
      { kategori: "lainnya", pesan: "Halo admin Vidya" },
      req({ authorization: "Bearer token-rusak" }),
    );
    expect(db.rows[1].user_id).toBeNull();
  });

  it("rate limit: kiriman ke-6 dalam sejam dari IP sama ditolak 429", async () => {
    const { service } = setup();
    for (let i = 0; i < 5; i++) {
      await service.submit({ kategori: "bug", pesan: `bug ke ${i}` }, "198.51.100.7", null);
    }
    await expect(
      service.submit({ kategori: "bug", pesan: "bug keenam" }, "198.51.100.7", null),
    ).rejects.toMatchObject({ status: 429 });
    // IP lain tidak ikut terblokir
    await expect(
      service.submit({ kategori: "bug", pesan: "dari IP lain" }, "198.51.100.8", null),
    ).resolves.toMatchObject({ ok: true });
  });

  it("migrasi 0003 hanya menambah tabel feedback, tanpa perintah destruktif", () => {
    const m = MIGRATIONS.find((x) => x.id === "0003_feedback");
    expect(m).toBeDefined();
    expect(m!.sql).toContain("CREATE TABLE IF NOT EXISTS feedback");
    expect(m!.sql).toContain("user_id UUID REFERENCES users(id)");
    expect(m!.sql).not.toMatch(/\bDELETE\s+FROM\b/i);
    expect(m!.sql).not.toMatch(/\bTRUNCATE\b/i);
    expect(m!.sql).not.toMatch(/\bDROP\s+TABLE\b/i);
    expect(m!.sql).not.toMatch(/\bALTER\s+TABLE\b/i);
  });
});
