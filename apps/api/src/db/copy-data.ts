import { createHash } from "node:crypto";

/**
 * Irisan 4 migrasi Vercel+Neon: salin data produksi lama -> Neon.
 *
 * Pengaman keras:
 * - Sumber hanya dibaca (CLI membungkusnya transaksi READ ONLY).
 * - Target hanya INSERT ... ON CONFLICT DO UPDATE (upsert idempoten).
 *   Tidak ada DELETE/TRUNCATE/DROP di jalur ini; baris target yang
 *   tidak ada di sumber TIDAK disentuh dan dilaporkan sebagai ekstra.
 * - Verifikasi per tabel: hitungan baris + checksum SHA-256 atas
 *   baris terurut kunci primer dengan serialisasi kanonik. Isi baris
 *   (email, hash, payload) tidak pernah dicetak.
 */

export interface TableSpec {
  name: string;
  columns: readonly string[];
  conflict: readonly string[];
}

/** Urutan FK: users dulu, lalu tabel yang mereferensikannya. */
export const COPY_TABLES: readonly TableSpec[] = [
  {
    name: "users",
    columns: ["id", "email", "password_hash", "nama", "jenjang", "prodi_id", "created_at", "google_sub"],
    conflict: ["id"],
  },
  {
    name: "user_progress",
    columns: ["user_id", "track", "data", "updated_at"],
    conflict: ["user_id", "track"],
  },
  {
    name: "tracker_entries",
    columns: ["id", "user_id", "formasi_id", "status", "snapshot", "saved_at"],
    conflict: ["user_id", "id"],
  },
  {
    name: "leaderboard",
    columns: ["user_id", "track", "nama", "xp", "level", "boss_score", "visible", "updated_at"],
    conflict: ["user_id", "track"],
  },
  {
    name: "payment_orders",
    columns: ["id", "user_id", "merchant_order_id", "jumlah", "status", "channel", "created_at"],
    conflict: ["id"],
  },
  {
    name: "user_entitlements",
    columns: ["id", "user_id", "jenis", "sumber", "aktif_dari", "aktif_sampai", "referensi", "created_at"],
    conflict: ["id"],
  },
  {
    name: "user_quota",
    columns: ["user_id", "track", "day", "drill_used", "sessions_used", "sessions_bonus"],
    conflict: ["user_id", "track", "day"],
  },
  {
    name: "payment_callback_log",
    columns: ["id", "merchant_order_id", "verified", "payload", "received_at"],
    conflict: ["id"],
  },
];

export interface QueryExecutor {
  query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
}

function canonical(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "bigint") return value.toString();
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      out[k] = canonical((value as Record<string, unknown>)[k]);
    }
    return out;
  }
  return value;
}

export function checksumRows(
  rows: readonly Record<string, unknown>[],
  columns: readonly string[],
): string {
  const hash = createHash("sha256");
  for (const row of rows) {
    const picked: Record<string, unknown> = {};
    for (const c of columns) picked[c] = canonical(row[c] ?? null);
    hash.update(JSON.stringify(picked));
    hash.update("\n");
  }
  return hash.digest("hex");
}

export function buildSelectSql(spec: TableSpec): string {
  return `SELECT ${spec.columns.join(", ")} FROM ${spec.name} ORDER BY ${spec.conflict.join(", ")}`;
}

export function buildUpsertSql(spec: TableSpec): string {
  const placeholders = spec.columns.map((_, i) => `$${i + 1}`).join(", ");
  const updates = spec.columns
    .filter((c) => !spec.conflict.includes(c))
    .map((c) => `${c} = EXCLUDED.${c}`)
    .join(", ");
  const action = updates ? `DO UPDATE SET ${updates}` : "DO NOTHING";
  return `INSERT INTO ${spec.name} (${spec.columns.join(", ")}) VALUES (${placeholders}) ON CONFLICT (${spec.conflict.join(", ")}) ${action}`;
}

export interface TableReport {
  table: string;
  sourceCount: number;
  sourceChecksum: string;
  targetCountBefore: number | null;
  targetCountAfter: number | null;
  targetExtraAfter: number | null;
  copiedChecksumMatches: boolean | null;
}

function pkKey(spec: TableSpec, row: Record<string, unknown>): string {
  return spec.conflict.map((c) => JSON.stringify(canonical(row[c] ?? null))).join("|");
}

export async function copyData(opts: {
  source: QueryExecutor;
  target: QueryExecutor;
  apply: boolean;
  tables?: readonly TableSpec[];
}): Promise<TableReport[]> {
  const reports: TableReport[] = [];
  for (const spec of opts.tables ?? COPY_TABLES) {
    const src = await opts.source.query(buildSelectSql(spec));
    const sourceChecksum = checksumRows(src.rows, spec.columns);
    let before: number | null = null;
    let after: number | null = null;
    let extra: number | null = null;
    let matches: boolean | null = null;
    if (opts.apply) {
      const beforeRows = await opts.target.query(buildSelectSql(spec));
      before = beforeRows.rows.length;
      const upsert = buildUpsertSql(spec);
      for (const row of src.rows) {
        await opts.target.query(upsert, spec.columns.map((c) => row[c] ?? null));
      }
      const afterRows = await opts.target.query(buildSelectSql(spec));
      after = afterRows.rows.length;
      const sourceKeys = new Set(src.rows.map((r) => pkKey(spec, r)));
      const copied = afterRows.rows.filter((r) => sourceKeys.has(pkKey(spec, r)));
      extra = afterRows.rows.length - copied.length;
      matches =
        copied.length === src.rows.length &&
        checksumRows(copied, spec.columns) === sourceChecksum;
    }
    reports.push({
      table: spec.name,
      sourceCount: src.rows.length,
      sourceChecksum,
      targetCountBefore: before,
      targetCountAfter: after,
      targetExtraAfter: extra,
      copiedChecksumMatches: matches,
    });
  }
  return reports;
}

export function sameDatabase(a: string, b: string): boolean {
  try {
    const ua = new URL(a);
    const ub = new URL(b);
    return (
      ua.hostname === ub.hostname &&
      (ua.port || "5432") === (ub.port || "5432") &&
      ua.pathname === ub.pathname &&
      decodeURIComponent(ua.username) === decodeURIComponent(ub.username)
    );
  } catch {
    return a === b;
  }
}
