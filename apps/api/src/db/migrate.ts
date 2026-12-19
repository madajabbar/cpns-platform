import type { Pool, PoolClient } from "pg";
import { MIGRATIONS, type Migration } from "./migrations";

/**
 * Runner migrasi sekali jalan, idempoten dan aman konkurensi.
 *
 * - Advisory lock sesi (pg_advisory_lock) memastikan hanya satu proses
 *   yang menjalankan migrasi pada satu waktu — penting di serverless
 *   (banyak instance cold-start bersamaan) maupun deploy paralel.
 *   Karena itu CLI migrasi sebaiknya memakai koneksi direct
 *   (DATABASE_URL_UNPOOLED), bukan pooler transaksi.
 * - Migrasi yang sudah tercatat di schema_migrations dilewati.
 * - Tiap migrasi jalan dalam satu transaksi: gagal = rollback penuh,
 *   tidak ada skema setengah jadi, dan tidak tercatat sebagai selesai.
 * - Di database produksi lama yang skemanya sudah terbentuk, migrasi
 *   0001 (DDL idempoten persis seperti startup lama) jalan sekali,
 *   tercatat, lalu tidak pernah diulang — termasuk DROP+ADD PRIMARY
 *   KEY yang dulu berulang tiap startup.
 */

// Kunci advisory khusus Vidya (arbitrer, stabil). Jangan diubah:
// mengubahnya memecah saling-kunci antar versi yang jalan bersamaan.
const ADVISORY_LOCK_KEY = 20261219;

export interface MigrationResult {
  applied: string[];
  skipped: string[];
}

type Queryable = Pick<PoolClient, "query">;

async function ensureMigrationsTable(client: Queryable): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

export async function runMigrations(
  pool: Pool,
  migrations: readonly Migration[] = MIGRATIONS,
): Promise<MigrationResult> {
  const client = await pool.connect();
  const applied: string[] = [];
  const skipped: string[] = [];
  try {
    await client.query("SELECT pg_advisory_lock($1)", [ADVISORY_LOCK_KEY]);
    try {
      await ensureMigrationsTable(client);
      const done = await client.query<{ id: string }>(
        "SELECT id FROM schema_migrations",
      );
      const doneIds = new Set(done.rows.map((r) => r.id));
      for (const migration of migrations) {
        if (doneIds.has(migration.id)) {
          skipped.push(migration.id);
          continue;
        }
        await client.query("BEGIN");
        try {
          await client.query(migration.sql);
          await client.query(
            "INSERT INTO schema_migrations (id) VALUES ($1)",
            [migration.id],
          );
          await client.query("COMMIT");
        } catch (err) {
          await client.query("ROLLBACK").catch(() => undefined);
          throw err;
        }
        applied.push(migration.id);
      }
    } finally {
      await client
        .query("SELECT pg_advisory_unlock($1)", [ADVISORY_LOCK_KEY])
        .catch(() => undefined);
    }
  } finally {
    client.release();
  }
  return { applied, skipped };
}
