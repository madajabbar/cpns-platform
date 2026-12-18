// SEO data layer — server-only (MEMBACA JSON yang sama dengan matcher).
// JANGAN impor dari komponen client: data formasi ~6,8MB tidak boleh bocor ke browser.

import { getFormasiRows, getTaxonomy, getMeta } from "./formasi-server";
import type { FormasiRow, Prodi } from "./matcher";

export const SITE_URL = "https://journeyofvidya.akusedang.online";

export interface InstansiSeo {
  slug: string;
  nama: string;
  totalFormasi: number;
  totalKuota: number;
  jabatan: { jabatan: string; jenis: string; kuota: number }[];
}

export interface JurusanSeo {
  slug: string;
  nama: string;
  rumpun: string;
  jenjang: string[];
  totalFormasi: number;
  totalKuota: number;
  instansi: { nama: string; total: number; kuota: number }[];
  rows: FormasiRow[]; // top N (urut kuota) untuk daftar jabatan
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const JABATAN_LIMIT = 8;

function buildInstansiList(): InstansiSeo[] {
  const rows = getFormasiRows();
  const byName = new Map<string, FormasiRow[]>();
  for (const r of rows) {
    const arr = byName.get(r.instansi);
    if (arr) arr.push(r);
    else byName.set(r.instansi, [r]);
  }
  const out: InstansiSeo[] = [];
  for (const [nama, rs] of byName) {
    const sorted = [...rs].sort((a, b) => b.kuota - a.kuota);
    out.push({
      slug: slugify(nama),
      nama,
      totalFormasi: rs.length,
      totalKuota: rs.reduce((s, r) => s + r.kuota, 0),
      jabatan: sorted.slice(0, JABATAN_LIMIT).map((r) => ({
        jabatan: r.jabatan,
        jenis: r.jenis_jabatan,
        kuota: r.kuota,
      })),
    });
  }
  out.sort((a, b) => b.totalFormasi - a.totalFormasi);
  return out;
}

let instansiCache: InstansiSeo[] | null = null;
export function getInstansiSeo(): InstansiSeo[] {
  if (!instansiCache) instansiCache = buildInstansiList();
  return instansiCache;
}

function buildJurusanList(): JurusanSeo[] {
  const rows = getFormasiRows();
  const taxonomy = getTaxonomy();
  const index = new Map<string, Prodi>(taxonomy.map((p) => [p.id, p]));
  const map = new Map<string, JurusanSeo>();

  for (const p of taxonomy) {
    map.set(p.id, {
      slug: p.id,
      nama: p.nama,
      rumpun: p.rumpun,
      jenjang: p.jenjang,
      totalFormasi: 0,
      totalKuota: 0,
      instansi: [],
      rows: [],
    });
  }

  for (const r of rows) {
    for (const id of r.kualifikasi_normalized) {
      const j = map.get(id);
      if (!j) continue;
      j.totalFormasi += 1;
      j.totalKuota += r.kuota;
      j.rows.push(r);
      const inst = j.instansi.find((i) => i.nama === r.instansi);
      if (inst) {
        inst.total += 1;
        inst.kuota += r.kuota;
      } else {
        j.instansi.push({ nama: r.instansi, total: 1, kuota: r.kuota });
      }
    }
  }

  const out: JurusanSeo[] = [];
  for (const j of map.values()) {
    if (j.totalFormasi === 0) continue; // jurusan tanpa formasi: tidak dibuat halaman
    j.rows.sort((a, b) => b.kuota - a.kuota);
    j.rows = j.rows.slice(0, JABATAN_LIMIT);
    j.instansi.sort((a, b) => b.total - a.total);
    out.push(j);
  }
  out.sort((a, b) => b.totalFormasi - a.totalFormasi);
  return out;
}

let jurusanCache: JurusanSeo[] | null = null;
export function getJurusanSeo(): JurusanSeo[] {
  if (!jurusanCache) jurusanCache = buildJurusanList();
  return jurusanCache;
}

export function getJurusanBySlug(slug: string): JurusanSeo | undefined {
  return getJurusanSeo().find((j) => j.slug === slug);
}

export function getMetaSeo(): {
  totalRows: number;
  instansiCount: number;
  tahun: number;
  event: string;
  sumber_url: string;
  fetched_at: string;
} {
  return getMeta();
}

export function getInstansiBySlug(slug: string): InstansiSeo | undefined {
  return getInstansiSeo().find((i) => i.slug === slug);
}
