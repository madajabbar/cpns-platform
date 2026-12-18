// Loader server-side untuk data formasi (HANYA dipakai server: route handler / server component).
// JSON formasi dibaca & di-parse SEKALAI lalu di-cache di module scope.
// JANGAN impor dari komponen client — itu akan mengirim JSON mentah ke browser.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { FormasiRow, Prodi } from "./matcher";

let rowsCache: FormasiRow[] | null = null;
let rowsSrCache: FormasiRow[] | null = null;
let rowsGuruCache: FormasiRow[] | null = null;
let taxonomyCache: Prodi[] | null = null;
let taxonomyIndexCache: Map<string, Prodi> | null = null;

function dataDir(): string {
  return path.join(process.cwd(), "data");
}

// Dataset utama: Nasional 2026. (Seed 2024 dipertahankan sebagai arsip di
// data/formasi_2024_seed.json dan tidak lagi menjadi sumber default.)
function loadRows(file: string): FormasiRow[] {
  return JSON.parse(readFileSync(path.join(dataDir(), file), "utf8")) as FormasiRow[];
}

export function getFormasiRows(): FormasiRow[] {
  if (!rowsCache) {
    rowsCache = loadRows("formasi_2026_seed.json");
  }
  return rowsCache;
}

// Event Sekolah Rakyat & Guru Agama disimpan terpisah (bukan dataset utama,
// tidak dicampur ke matcher). Dipakai untuk data/info tambahan bila perlu.
export function getFormasiSekolahRakyatRows(): FormasiRow[] {
  if (!rowsSrCache) {
    rowsSrCache = loadRows("formasi_2026_sekolah_rakyat_seed.json");
  }
  return rowsSrCache;
}

export function getFormasiGuruAgamaRows(): FormasiRow[] {
  if (!rowsGuruCache) {
    rowsGuruCache = loadRows("formasi_2026_guru_agama_seed.json");
  }
  return rowsGuruCache;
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

export interface FormasiMeta {
  totalRows: number;
  instansiCount: number;
  tahun: number;
  event: string;
  sumber_url: string;
  fetched_at: string;
}

export function getMeta(): FormasiMeta {
  const rows = getFormasiRows();
  const instansiCount = new Set(rows.map((r) => r.instansi)).size;
  const first = rows[0] as FormasiRow & {
    tahun_seleksi?: number;
    event?: string;
    sumber_url?: string;
    fetched_at?: string;
  };
  return {
    totalRows: rows.length,
    instansiCount,
    tahun: first?.tahun_seleksi ?? 2026,
    event: first?.event ?? "Seleksi CASN Nasional 2026",
    sumber_url: first?.sumber_url ?? "https://sscasn.bkn.go.id/daftar-formasi",
    fetched_at: first?.fetched_at ?? "2026-12-18",
  };
}
