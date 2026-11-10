import { Injectable, NotFoundException } from "@nestjs/common";
import { DbService } from "../db";

export interface ProgressResponse {
  data: unknown;
  updatedAt: Date;
}

@Injectable()
export class ProgressService {
  constructor(private db: DbService) {}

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
    return { data: row.data, updatedAt: row.updated_at };
  }
}
