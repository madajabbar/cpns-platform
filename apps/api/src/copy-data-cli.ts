import { createPool } from "./db/pool";
import { copyData, sameDatabase } from "./db/copy-data";

/**
 * CLI salin data irisan 4: sumber (API lama) -> target (Neon).
 *
 * Dry-run adalah DEFAULT: hanya membaca sumber dan mencetak hitungan
 * + checksum per tabel. Penulisan ke target hanya dengan --apply.
 * Sumber dibungkus transaksi READ ONLY; target satu transaksi
 * upsert idempoten tanpa DELETE/TRUNCATE. Connection string dan isi
 * baris tidak pernah dicetak.
 *
 * Env: SOURCE_DATABASE_URL (wajib),
 *      TARGET_DATABASE_URL (atau DATABASE_URL_UNPOOLED/DATABASE_URL).
 */
async function main(): Promise<void> {
  const apply = process.argv.includes("--apply");
  const sourceUrl = process.env.SOURCE_DATABASE_URL;
  const targetUrl =
    process.env.TARGET_DATABASE_URL ??
    process.env.DATABASE_URL_UNPOOLED ??
    process.env.DATABASE_URL;
  if (!sourceUrl) {
    console.error("SOURCE_DATABASE_URL tidak diatur — dibatalkan.");
    process.exitCode = 1;
    return;
  }
  if (apply && !targetUrl) {
    console.error("TARGET_DATABASE_URL tidak diatur — --apply dibatalkan.");
    process.exitCode = 1;
    return;
  }
  if (apply && targetUrl && sameDatabase(sourceUrl, targetUrl)) {
    console.error("DITOLAK: sumber dan target database yang sama.");
    process.exitCode = 1;
    return;
  }
  const sourcePool = createPool(process.env, sourceUrl);
  const source = await sourcePool.connect();
  const targetPool = apply && targetUrl ? createPool(process.env, targetUrl) : null;
  const target = targetPool ? await targetPool.connect() : null;
  try {
    await source.query("BEGIN");
    await source.query("SET TRANSACTION READ ONLY");
    if (target) await target.query("BEGIN");
    const reports = await copyData({
      source,
      target: target ?? source,
      apply,
    });
    let ok = true;
    for (const r of reports) {
      console.log(
        `${r.table}: sumber=${r.sourceCount} sha256=${r.sourceChecksum}` +
          (apply
            ? ` target_sebelum=${r.targetCountBefore} target_sesudah=${r.targetCountAfter}` +
              ` ekstra=${r.targetExtraAfter} checksum_cocok=${r.copiedChecksumMatches}`
            : " (dry-run, tidak menulis)"),
      );
      if (apply && r.copiedChecksumMatches !== true) ok = false;
    }
    await source.query("COMMIT");
    if (target) {
      if (ok) await target.query("COMMIT");
      else await target.query("ROLLBACK");
    }
    if (!ok) {
      console.error("verifikasi checksum GAGAL — transaksi target di-rollback.");
      process.exitCode = 1;
    } else {
      console.log(apply ? "salin data selesai, checksum cocok semua tabel." : "dry-run selesai.");
    }
  } catch (err) {
    try { await source.query("ROLLBACK"); } catch { /* abaikan */ }
    if (target) { try { await target.query("ROLLBACK"); } catch { /* abaikan */ } }
    throw err;
  } finally {
    source.release();
    await sourcePool.end();
    if (target) target.release();
    if (targetPool) await targetPool.end();
  }
}

main().catch((err: unknown) => {
  console.error("salin data gagal:", err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
