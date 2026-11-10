// Loader server-side untuk data formasi (HANYA dipakai server: route handler / server component).
// JSON formasi (~6,8MB) dibaca & di-parse SEKALI lalu di-cache di module scope.
// JANGAN impor dari komponen client — itu akan mengirim JSON mentah ke browser.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { FormasiRow, Prodi } from "./matcher";

let rowsCache: FormasiRow[] | null = null;
let taxonomyCache: Prodi[] | null = null;
let taxonomyIndexCache: Map<string, Prodi> | null = null;

function dataDir(): string {
  return path.join(process.cwd(), "data");
}

export function getFormasiRows(): FormasiRow[] {
  if (!rowsCache) {
    rowsCache = JSON.parse(
      readFileSync(path.join(dataDir(), "formasi_2024_seed.json"), "utf8"),
    ) as FormasiRow[];
  }
  return rowsCache;
}

export function getTaxonomy(): Prodi[] {
  if (!taxonomyCache) {
    taxonomyCache = JSON.parse(
      readFileSync(path.join(dataDir(), "jurusan_taxonomy.json"), "utf8"),
    ) as Prodi[];
    // Data seed tidak konsisten: beberapa jenjang string ("S-1"), beberapa kosong.
    // Normalisasi di batas baca agar seluruh konsumen mendapat string[].
    for (const p of taxonomyCache) {
      if (!Array.isArray(p.jenjang)) {
        p.jenjang = p.jenjang ? [p.jenjang] : [];
      }
    }
  }
  return taxonomyCache;
}

export function getTaxonomyIndex(): Map<string, Prodi> {
  if (!taxonomyIndexCache) {
    taxonomyIndexCache = new Map<string, Prodi>();
    for (const p of getTaxonomy()) taxonomyIndexCache.set(p.id, p);
  }
  return taxonomyIndexCache;
}

export function getMeta(): { totalRows: number; instansiCount: number } {
  const rows = getFormasiRows();
  const instansiCount = new Set(rows.map((r) => r.instansi)).size;
  return { totalRows: rows.length, instansiCount };
}
