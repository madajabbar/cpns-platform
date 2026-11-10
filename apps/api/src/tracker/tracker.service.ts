import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { DbService, TrackerRow } from "../db";

export const STATUS_TRACKER = [
  "Belum dilamar",
  "Berkas disiapkan",
  "Terdaftar SSCASN",
  "SKD",
  "SKB",
  "Selesai",
] as const;

export const TRACKER_MAX = 3;

/** Bentuk yang dikembalikan ke klien (cocok dgn TrackerEntry klien). */
export interface TrackerEntryView {
  id: string;
  status: string;
  savedAt: Date;
  snapshot: unknown;
}

function toView(row: TrackerRow): TrackerEntryView {
  return {
    id: row.id,
    status: row.status,
    savedAt: row.saved_at,
    snapshot: row.snapshot,
  };
}

function assertStatus(status: string): void {
  if (!STATUS_TRACKER.includes(status as (typeof STATUS_TRACKER)[number])) {
    throw new BadRequestException("Status tracker tidak dikenal");
  }
}

@Injectable()
export class TrackerService {
  constructor(private db: DbService) {}

  async list(userId: string): Promise<TrackerEntryView[]> {
    const rows = await this.db.trackerList(userId);
    return rows.map(toView);
  }

  async create(
    userId: string,
    body: { id?: string; formasi_id?: string; status?: string; snapshot?: unknown },
  ): Promise<TrackerEntryView> {
    const id = (body.id ?? body.formasi_id ?? "").trim();
    if (!id) {
      throw new BadRequestException("id/formasi_id wajib diisi");
    }
    const status = body.status ?? "Belum dilamar";
    assertStatus(status);

    const count = await this.db.trackerCount(userId);
    if (count >= TRACKER_MAX) {
      throw new BadRequestException(
        `Tracker gratis maksimal ${TRACKER_MAX} formasi. Hapus salah satu untuk menyimpan yang baru.`,
      );
    }
    const existing = await this.db.trackerById(userId, id);
    if (existing) {
      throw new ConflictException("Formasi ini sudah ada di tracker.");
    }
    const row = await this.db.trackerInsert({
      id,
      userId,
      formasiId: id,
      status,
      snapshot: body.snapshot ?? {},
    });
    return toView(row);
  }

  async updateStatus(
    userId: string,
    id: string,
    status: string,
  ): Promise<TrackerEntryView> {
    assertStatus(status);
    const row = await this.db.trackerUpdateStatus(userId, id, status);
    if (!row) {
      throw new NotFoundException("Entri tracker tidak ditemukan");
    }
    return toView(row);
  }

  async remove(userId: string, id: string): Promise<void> {
    const ok = await this.db.trackerDelete(userId, id);
    if (!ok) {
      throw new NotFoundException("Entri tracker tidak ditemukan");
    }
  }
}
