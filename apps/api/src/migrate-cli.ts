import { createPool } from "./db/pool";
import { runMigrations } from "./db/migrate";

/**
 * CLI migrasi sekali jalan: `npm run migrate` (setelah build).
 *
 * Memakai DATABASE_URL_UNPOOLED (koneksi direct Neon) bila ada, jatuh
 * ke DATABASE_URL. Advisory lock + DDL tidak cocok lewat pooler mode
 * transaksi. Connection string tidak pernah dicetak.
 */
async function main(): Promise<void> {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) {
    console.error(
      "DATABASE_URL_UNPOOLED / DATABASE_URL tidak diatur — migrasi dibatalkan.",
    );
    process.exitCode = 1;
    return;
  }
  const pool = createPool(process.env, url);
  try {
    const { applied, skipped } = await runMigrations(pool);
    for (const id of applied) console.log(`migrasi diterapkan: ${id}`);
    for (const id of skipped) console.log(`migrasi dilewati (sudah jalan): ${id}`);
    if (applied.length === 0 && skipped.length === 0) {
      console.log("tidak ada migrasi terdaftar.");
    }
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  console.error(
    "migrasi gagal:",
    err instanceof Error ? err.message : String(err),
  );
  process.exitCode = 1;
});
