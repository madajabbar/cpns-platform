import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DbService } from "../db";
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

/** Jatah gratis drill per hari (soal). Otoritatif — bukan dari klien. */
export const FREE_DRILL_DAILY = Number(process.env.FREE_DRILL_DAILY ?? 10);
/** Panjang satu set drill yang dilayani. */
const DRILL_SET_SIZE = 10;

function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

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
        return this.serveBoss(t, params, active);
      case "remedial":
        return this.serveRemedial(t, params, active);
      default:
        throw new ForbiddenException("mode battle tidak dikenal");
    }
  }

  private async serveDrill(
    userId: string,
    track: string,
    params: BattleServeParams,
    active: boolean,
  ): Promise<Question[]> {
    const day = todayLocal();
    const used = await this.db.quotaDrillUsed(userId, track, day);
    const remaining = Math.max(0, FREE_DRILL_DAILY - used);

    if (!active && remaining === 0) {
      throw new ForbiddenException("Kuota latihan habis. Buka Premium atau tonton iklan.");
    }

    // Jumlah yang boleh dilayani: gratis dibatasi sisa kuota; premium tanpa batas.
    const limit = active ? DRILL_SET_SIZE : Math.min(DRILL_SET_SIZE, remaining);
    if (limit <= 0) {
      throw new ForbiddenException("Kuota latihan habis. Buka Premium atau tonton iklan.");
    }

    let qs: Question[];
    if (params.topik) {
      const floor = findFloor(params.topik, track);
      if (!floor) throw new ForbiddenException("lantai tidak dikenal");
      qs = floorQuestions(floor, track, limit);
    } else {
      qs = drillQuestions(params.subtes ?? "TIU", track, limit);
    }

    // Catat pemakaian di server (atomik, tidak bisa direset klien).
    await this.db.quotaAddDrill(userId, track, day, qs.length);
    return qs;
  }

  private serveBoss(track: string, params: BattleServeParams, active: boolean): Question[] {
    const tryoutId = Number(params.tryout ?? 1) === 2 ? 2 : 1;
    if (tryoutId === 2 && !active) {
      throw new ForbiddenException("Gerbang kedua hanya terbuka untuk Premium atau akses iklan 24 jam.");
    }
    return bossQuestions(track, tryoutId);
  }

  private serveRemedial(track: string, params: BattleServeParams, active: boolean): Question[] {
    const ids = params.qids ?? [];
    if (ids.length === 0) return [];
    if (!active) {
      const gated = gatedQuestionIds(track);
      if (ids.some((id) => gated.has(id))) {
        throw new ForbiddenException("Gerbang kedua hanya terbuka untuk Premium atau akses iklan 24 jam.");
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
        throw new ForbiddenException("Gerbang kedua hanya terbuka untuk Premium atau akses iklan 24 jam.");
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
