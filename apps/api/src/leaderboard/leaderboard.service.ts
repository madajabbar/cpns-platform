import { Injectable } from "@nestjs/common";
import { DbService, LeaderboardRow } from "../db";
import { resolveTrack } from "../tracks";

export interface LeaderboardView {
  userId: string;
  nama: string | null;
  xp: number;
  level: number;
  bossScore: number;
  visible: boolean;
  updatedAt: Date;
}

function toView(r: LeaderboardRow): LeaderboardView {
  return {
    userId: r.user_id,
    nama: r.nama,
    xp: r.xp,
    level: r.level,
    bossScore: r.boss_score,
    visible: r.visible,
    updatedAt: r.updated_at,
  };
}

@Injectable()
export class LeaderboardService {
  constructor(private db: DbService) {}

  /** Skor bos = jumlah skor semua gerbang pada hasil try out terakhir. */
  private bossScore(lastBoss: unknown): number {
    const b = lastBoss as
      | { subtes?: Array<{ skor?: unknown }> }
      | null
      | undefined;
    if (!b || !Array.isArray(b.subtes)) return 0;
    return b.subtes.reduce((s, x) => s + (Number(x?.skor) || 0), 0);
  }

  /** Hitung ulang baris leaderboard dari progres tersinkron. */
  async syncFromProgress(userId: string, track: string, data: unknown): Promise<void> {
    const p = (data ?? {}) as Record<string, unknown>;
    const nama = typeof p.name === "string" && p.name.trim() ? p.name : null;
    const xp = Math.max(0, Number(p.xp) || 0);
    const level = Math.floor(xp / 100) + 1;
    await this.db.leaderboardUpsert({
      userId,
      track,
      nama,
      xp,
      level,
      bossScore: this.bossScore(p.lastBoss),
    });
  }

  async list(limit: number, track?: string): Promise<LeaderboardView[]> {
    const t = resolveTrack(track);
    const rows = await this.db.leaderboardList(limit, t);
    return rows.map(toView);
  }

  async mine(userId: string, track?: string): Promise<LeaderboardView | null> {
    const t = resolveTrack(track);
    const row = await this.db.leaderboardByUserId(userId, t);
    return row ? toView(row) : null;
  }

  async setVisible(
    userId: string,
    track: string | undefined,
    visible: boolean,
  ): Promise<LeaderboardView | null> {
    const t = resolveTrack(track);
    const row = await this.db.setLeaderboardVisible(userId, t, visible);
    return row ? toView(row) : null;
  }
}
