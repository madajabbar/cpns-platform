import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt.guard";
import { BattleService, CheckAnswer, FloorAvailability } from "./battle.service";
import type { Question } from "./questions.data";

/**
 * Satu-satunya jalur penyajian soal pertempuran.
 * Auth wajib; gerbang kuota/entitlement dijalankan di service SEBELUM soal
 * dikirim. Manipulasi localStorage tidak pernah terbaca di sini.
 */

// Payload yang disajikan ke klien: TANPA kunci jawaban, pembahasan, dan skor
// opsi. Skor hanya diungkap lewat POST /battle/check (sumber kebenaran server)
// — skor opsi pre-jawaban adalah kunci yang bocor (D-SIT-7).
type ServeQuestion = Omit<Question, 'kunci_jawaban' | 'pembahasan' | 'opsi'> & {
  opsi: Omit<Question['opsi'][number], 'skor'>[];
};
@Controller("battle")
@UseGuards(JwtAuthGuard)
export class BattleController {
  constructor(private battle: BattleService) {}

  @Get("questions")
  async questions(
    @Req() req: Request & { user: JwtPayload },
    @Query("mode") mode: string,
    @Query("subtes") subtes?: string,
    @Query("topik") topik?: string,
    @Query("tryout") tryout?: string,
    @Query("track") track?: string,
    @Query("qids") qids?: string,
  ): Promise<ServeQuestion[]> {
    const ids = qids ? qids.split(",").map((s) => s.trim()).filter(Boolean) : undefined;
    const qs = await this.battle.serve(req.user.sub, track, { mode, subtes, topik, tryout, qids: ids });
    // JANGAN kirim kunci/pembahasan/skor opsi — penilaian hanya via POST /battle/check.
    return qs.map(({ kunci_jawaban, pembahasan, opsi, ...safe }) => ({
      ...safe,
      opsi: opsi.map(({ skor, ...opt }) => opt),
    }));
  }

  @Post("check")
  @HttpCode(HttpStatus.OK)
  async check(
    @Req() req: Request & { user: JwtPayload },
    @Body() body: { questionId?: string; kunci?: string },
  ): Promise<CheckAnswer> {
    return this.battle.check(req.user.sub, body.questionId ?? "", body.kunci);
  }

  @Get("meta")
  meta(@Query("track") track?: string): Promise<FloorAvailability[]> {
    return this.battle.floorAvailability(track);
  }
}
