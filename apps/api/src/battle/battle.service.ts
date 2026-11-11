import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DbService, jakartaDayKey } from "../db";
import { PaymentsService } from "../payments/payments.service";
import { resolveTrack } from "../tracks";
import {
  bossQuestions,
  drillQuestions,
  findFloor,
  floorMatches,
  floorQuestions,
  gatedQuestionIds,
  questionById,
  questionsByIds,
  towersFor,
  type Question,
} from "./questions.data";

/** Jatah gratis sesi battle per hari per track. Otoritatif — bukan dari klien. */
export const FREE_SESSIONS_DAILY = Number(process.env.FREE_SESSIONS_DAILY ?? 3);
/** Panjang satu set drill yang dilayani per sesi. */
const DRILL_SET_SIZE = 10;
/** Pesan gerbang saat kuota sesi gratis habis. */
const SESSION_GATE_MSG =
  "Kuota hari ini habis. Tonton iklan untuk +1 kali main, atau upgrade Premium Rp29.000/musim.";

export interface BattleServeParams {
  mode: string;
  subtes?: string;
  topik?: string;
  tryout?: string;
  qids?: string[];
}

export interface FloorAvailability {
  key: string;
  subtes: string;
  count: number;
}

export interface CheckAnswer {
  benar: boolean;
  kunci_jawaban: string;
  pembahasan: string;
  skor: number;
  skor_maksimal: number;
}

@Injectable()
export class BattleService {
  constructor(private db: DbService, private payments: PaymentsService) {}

  /**
   * Penyajian soal — gerbang SERVER-side. Semua mode pertempuran lewat sini;
   * manipulasi localStorage/token klien tidak berpengaruh.
   */
  async serve(userId: string, track: string | undefined, params: BattleServeParams): Promise<Question[]> {
    const t = resolveTrack(track);
    const mode = params.mode;
    const entitlement = await this.payments.entitlementsForUser(userId);
    const active = entitlement.premium.active || entitlement.temporary.active;

    switch (mode) {
      case "drill":
        return this.serveDrill(userId, t, params, active);
      case "boss":
        return this.serveBoss(userId, t, params, active);
      case "remedial":
        return this.serveRemedial(t, params, active);
      default:
        throw new ForbiddenException("mode battle tidak dikenal");
    }
  }

  /**
   * Gerbang kuota sesi — dipanggil SEKALI saat sesi battle baru (drill/boss)
   * dilayani. Gratis: 3 sesi/hari/track. Premium: tanpa batas. Kamp
   * Perbaikan (remedial) TIDAK lewat sini. Pemakaian dicatat atomik di
   * server (D-SIT-6: klien tidak bisa mereset).
   */
  private async consumeSession(userId: string, track: string, active: boolean): Promise<void> {
    if (active) return;
    const day = jakartaDayKey();
    const used = await this.db.quotaSessionsUsed(userId, track, day);
    const bonus = await this.db.quotaBonus(userId, track, day);
    const consumed = Math.max(0, used - bonus);
    if (consumed >= FREE_SESSIONS_DAILY) {
      throw new ForbiddenException(SESSION_GATE_MSG);
    }
    await this.db.quotaAddSession(userId, track, day, 1);
  }

  private async serveDrill(
    userId: string,
    track: string,
    params: BattleServeParams,
    active: boolean,
  ): Promise<Question[]> {
    let qs: Question[];
    if (params.topik) {
      const floor = findFloor(params.topik, track);
      if (!floor) throw new ForbiddenException("lantai tidak dikenal");
      qs = floorQuestions(floor, track, DRILL_SET_SIZE);
    } else {
      qs = drillQuestions(params.subtes ?? "TIU", track, DRILL_SET_SIZE);
    }

    if (qs.length > 0) {
      await this.consumeSession(userId, track, active);
    }
    return qs;
  }

  private async serveBoss(
    userId: string,
    track: string,
    params: BattleServeParams,
    active: boolean,
  ): Promise<Question[]> {
    const tryoutId = Number(params.tryout ?? 1) === 2 ? 2 : 1;
    if (tryoutId === 2 && !active) {
      throw new ForbiddenException("Gerbang kedua hanya terbuka untuk Premium.");
    }
    const qs = bossQuestions(track, tryoutId);
    await this.consumeSession(userId, track, active);
    return qs;
  }

  private serveRemedial(track: string, params: BattleServeParams, active: boolean): Question[] {
    const ids = params.qids ?? [];
    if (ids.length === 0) return [];
    if (!active) {
      const gated = gatedQuestionIds(track);
      if (ids.some((id) => gated.has(id))) {
        throw new ForbiddenException("Gerbang kedua hanya terbuka untuk Premium.");
      }
    }
    return questionsByIds(ids, track);
  }

  /**
   * Penilaian per-jawaban (sumber kebenaran benar/salah). Dipanggil klien
   * SAAT menjawab satu soal — bukan menyajikan kunci penuh. Hanya soal yang
   * diminta yang dibalas; set gated tetap dijaga entitlement.
   */
  async check(userId: string, questionId: string, kunci: string | undefined): Promise<CheckAnswer> {
    if (!questionId || kunci === undefined) {
      throw new BadRequestException("questionId dan kunci wajib diisi");
    }
    const q = questionById(questionId);
    if (!q) throw new NotFoundException("soal tidak dikenal");
    const gated =
      gatedQuestionIds("cpns").has(questionId) || gatedQuestionIds("utbk").has(questionId);
    if (gated) {
      const entitlement = await this.payments.entitlementsForUser(userId);
      const active = entitlement.premium.active || entitlement.temporary.active;
      if (!active) {
        throw new ForbiddenException("Gerbang kedua hanya terbuka untuk Premium.");
      }
    }
    const opt = q.opsi.find((o) => o.kunci === kunci);
    const skor = opt ? opt.skor : 0;
    const skorMaksimal = Math.max(...q.opsi.map((o) => o.skor));
    return {
      benar: kunci === q.kunci_jawaban,
      kunci_jawaban: q.kunci_jawaban,
      pembahasan: q.pembahasan,
      skor,
      skor_maksimal: skorMaksimal,
    };
  }

  /** Metadata ketersediaan lantai (count soal) — untuk tampilan peta. */
  async floorAvailability(track: string | undefined): Promise<FloorAvailability[]> {
    const t = resolveTrack(track);
    const out: FloorAvailability[] = [];
    for (const tw of towersFor(t)) {
      for (const f of tw.floors) {
        const count = floorQuestions(f, t, Number.MAX_SAFE_INTEGER).length;
        out.push({ key: f.key, subtes: tw.subtes, count });
      }
    }
    return out;
  }
}
