import { BadRequestException, HttpException, Inject, Injectable } from "@nestjs/common";
import { DbService } from "../db";
import type { RateStore } from "../store/ephemeral-store";

export const FEEDBACK_RATE_STORE = Symbol("FEEDBACK_RATE_STORE");
export const FEEDBACK_CATEGORIES = ["saran", "bug", "soal", "lainnya"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export interface FeedbackInput {
  kategori?: unknown;
  pesan?: unknown;
  kontak?: unknown;
}

export interface ValidFeedback {
  kategori: FeedbackCategory;
  pesan: string;
  kontak: string | null;
}

/** Validasi murni masukan feedback (IOFI-20261220-05). */
export function validateFeedback(body: FeedbackInput): ValidFeedback {
  if (!body || typeof body !== "object") {
    throw new BadRequestException("Body feedback tidak valid");
  }
  const kategori =
    typeof body.kategori === "string" ? body.kategori.trim().toLowerCase() : "";
  if (!(FEEDBACK_CATEGORIES as readonly string[]).includes(kategori)) {
    throw new BadRequestException(
      "Kategori harus salah satu: Saran, Bug, Soal, Lainnya",
    );
  }
  const pesan = typeof body.pesan === "string" ? body.pesan.trim() : "";
  if (pesan.length < 3 || pesan.length > 2000) {
    throw new BadRequestException("Pesan wajib 3-2000 karakter");
  }
  let kontak: string | null = null;
  if (body.kontak !== undefined && body.kontak !== null && body.kontak !== "") {
    if (typeof body.kontak !== "string") {
      throw new BadRequestException("Kontak tidak valid");
    }
    kontak = body.kontak.trim();
    if (kontak.length > 200) {
      throw new BadRequestException("Kontak maksimal 200 karakter");
    }
    if (!kontak) kontak = null;
  }
  return { kategori: kategori as FeedbackCategory, pesan, kontak };
}

@Injectable()
export class FeedbackService {
  constructor(
    private db: DbService,
    @Inject(FEEDBACK_RATE_STORE) private store: RateStore,
  ) {}

  async submit(body: FeedbackInput, ip: string, userId: string | null) {
    const valid = validateFeedback(body);
    await this.assertRateLimit(ip);
    const row = await this.db.insertFeedback({ userId, ...valid });
    return { ok: true, id: row.id, created_at: row.created_at };
  }

  private async assertRateLimit(ip: string): Promise<void> {
    const limit = Number(process.env.FEEDBACK_RATE_LIMIT ?? 5);
    const windowSec = 3600;
    try {
      const n = await this.store.incr(`rl:feedback:${ip}`, windowSec);
      if (n > limit) {
        throw new HttpException(
          { error: "terlalu_banyak_percobaan", retryAfterSec: windowSec },
          429,
        );
      }
    } catch (e) {
      if (e instanceof HttpException) throw e;
      // Store rate-limit tidak terjangkau: jangan sampai masukan
      // pengguna hilang karenanya (fail-open, validasi tetap jalan).
    }
  }
}
