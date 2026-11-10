import { Injectable, NotFoundException } from "@nestjs/common";
import { DbService } from "../db";
import { LeaderboardService } from "../leaderboard/leaderboard.service";
import { resolveTrack } from "../tracks";

export interface ProgressResponse {
  data: unknown;
  updatedAt: Date;
}

@Injectable()
export class ProgressService {
  constructor(
    private db: DbService,
    private lb: LeaderboardService,
  ) {}

  async get(userId: string, track?: string): Promise<ProgressResponse> {
    const t = resolveTrack(track);
    const row = await this.db.progressByUserId(userId, t);
    if (!row) {
      throw new NotFoundException("Belum ada progres tersimpan");
    }
    return { data: row.data, updatedAt: row.updated_at };
  }

  async save(userId: string, track: string | undefined, data: unknown): Promise<ProgressResponse> {
    const t = resolveTrack(track);
    if (data === undefined || data === null) {
      data = {};
    }
    const row = await this.db.upsertProgress(userId, t, data);
    // Sinkronisasi leaderboard saat progres tersimpan (ambil dari blob progres).
    await this.lb.syncFromProgress(userId, t, row.data);
    return { data: row.data, updatedAt: row.updated_at };
  }
}
