import {
  COPY_TABLES,
  buildSelectSql,
  buildUpsertSql,
  checksumRows,
  copyData,
  sameDatabase,
  type QueryExecutor,
} from "../src/db/copy-data";

describe("salin data irisan 4 (pengaman)", () => {
  it("8 tabel inventaris, users pertama (urutan FK)", () => {
    expect(COPY_TABLES.map((t) => t.name)).toEqual([
      "users", "user_progress", "tracker_entries", "leaderboard",
      "payment_orders", "user_entitlements", "user_quota", "payment_callback_log",
    ]);
  });

  it("SQL hanya SELECT + upsert, tanpa DELETE/TRUNCATE/DROP", () => {
    for (const spec of COPY_TABLES) {
      const all = `${buildSelectSql(spec)}; ${buildUpsertSql(spec)}`;
      expect(all).not.toMatch(/\b(DELETE|TRUNCATE|DROP)\b/i);
      expect(buildUpsertSql(spec)).toContain("ON CONFLICT");
    }
  });

  it("checksum stabil terhadap urutan kunci JSON dan Date", () => {
    const a = [{ id: "1", data: { b: 2, a: 1 }, at: new Date("2026-12-19T00:00:00Z") }];
    const b = [{ id: "1", data: { a: 1, b: 2 }, at: "2026-12-19T00:00:00.000Z" }];
    expect(checksumRows(a, ["id", "data", "at"])).toBe(checksumRows(b, ["id", "data", "at"]));
    expect(checksumRows(a, ["id"])).not.toBe(checksumRows([{ id: "2" }], ["id"]));
  });

  it("sameDatabase mendeteksi sumber=target", () => {
    expect(sameDatabase("postgres://u:p@h:5432/db", "postgres://u:lain@h/db")).toBe(true);
    expect(sameDatabase("postgres://u:p@h/db", "postgres://u:p@h/db2")).toBe(false);
    expect(sameDatabase("postgres://u:p@h/db", "postgres://u:p@neon/db")).toBe(false);
  });

  it("dry-run tidak menulis ke target; apply upsert + verifikasi checksum", async () => {
    const spec = COPY_TABLES[1]; // user_progress
    const sourceRows = [
      { user_id: "u1", track: "cpns", data: { xp: 10 }, updated_at: new Date("2026-12-19T00:00:00Z") },
      { user_id: "u1", track: "utbk", data: { xp: 5 }, updated_at: new Date("2026-12-19T00:00:00Z") },
    ];
    const source: QueryExecutor = { query: async () => ({ rows: sourceRows }) };
    const targetStore = new Map<string, Record<string, unknown>>();
    targetStore.set("u9|cpns", { user_id: "u9", track: "cpns", data: { xp: 1 }, updated_at: new Date() });
    let writes = 0;
    const target: QueryExecutor = {
      query: async (text, params) => {
        if (text.startsWith("INSERT")) {
          writes++;
          const row: Record<string, unknown> = {};
          spec.columns.forEach((c, i) => (row[c] = params?.[i]));
          targetStore.set(`${row.user_id}|${row.track}`, row);
          return { rows: [] };
        }
        return { rows: [...targetStore.values()] };
      },
    };
    const dry = await copyData({ source, target, apply: false, tables: [spec] });
    expect(writes).toBe(0);
    expect(dry[0].sourceCount).toBe(2);
    const applied = await copyData({ source, target, apply: true, tables: [spec] });
    expect(writes).toBe(2);
    expect(applied[0].copiedChecksumMatches).toBe(true);
    expect(applied[0].targetCountBefore).toBe(1);
    expect(applied[0].targetCountAfter).toBe(3);
    expect(applied[0].targetExtraAfter).toBe(1); // baris ekstra tidak dihapus
    // idempoten: jalan kedua hasil sama
    const again = await copyData({ source, target, apply: true, tables: [spec] });
    expect(again[0].copiedChecksumMatches).toBe(true);
    expect(again[0].targetCountAfter).toBe(3);
  });
});
