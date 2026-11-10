import { Injectable, NotFoundException } from "@nestjs/common";
import { DbService } from "../db";
import { LeaderboardService } from "../leaderboard/leaderboard.service";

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

  async get(userId: string): Promise<ProgressResponse> {
    const row = await this.db.progressByUserId(userId);
    if (!row) {
      throw new NotFoundException("Belum ada progres tersimpan");
    }
    return { data: row.data, updatedAt: row.updated_at };
  }

  async save(userId: string, data: unknown): Promise<ProgressResponse> {
    if (data === undefined || data === null) {
      data = {};
    }
    const row = await this.db.upsertProgress(userId, data);
    // Sinkronisasi leaderboard saat progres tersimpan (ambil dari blob progres).
    await this.lb.syncFromProgress(userId, row.data);
    return { data: row.data, updatedAt: row.updated_at };
  }
}
