import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt.guard";
import { BattleService, FloorAvailability } from "./battle.service";
import type { Question } from "./questions.data";

/**
 * Satu-satunya jalur penyajian soal pertempuran.
 * Auth wajib; gerbang kuota/entitlement dijalankan di service SEBELUM soal
 * dikirim. Manipulasi localStorage tidak pernah terbaca di sini.
 */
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
  ): Promise<Question[]> {
    const ids = qids ? qids.split(",").map((s) => s.trim()).filter(Boolean) : undefined;
    const qs = await this.battle.serve(req.user.sub, track, { mode, subtes, topik, tryout, qids: ids });
    // Gerbang kuota/entitlement ditegakkan server-side di atas (403 bila tak
    // berhak). Soal lengkap hanya dikirim ke pengguna terautentikasi yang lolos
    // gerbang — layar klien tetap dapat menilai. Tidak ada bundel di build web.
    return qs;
  }

  @Get("meta")
  meta(@Query("track") track?: string): Promise<FloorAvailability[]> {
    return this.battle.floorAvailability(track);
  }
}
