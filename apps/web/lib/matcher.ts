// Matcher formasi — logika murni, tanpa impor data JSON.
// Data dioper dari luar (server-side, lihat ./formasi-server.ts) agar mudah diuji unit.

export type JenjangFilter = "Semua" | "SMA" | "D3" | "S1" | "S2";
export type MatchGroup = "Exact" | "Rumpun" | "Terbuka";
export type PeluangLevel = "Rendah" | "Sedang" | "Tinggi";

export interface Prodi {
  id: string;
  nama: string;
  jenjang: string[];
  rumpun: string;
  alias: string[];
}

export interface FormasiRow {
  id: string;
  instansi: string;
  unit_penempatan: string;
  jabatan: string;
  jenis_jabatan: string;
  kuota: number;
  jenjang: string;
  kualifikasi_raw: string;
  kualifikasi_normalized: string[];
  syarat_tambahan?: string;
  jenis_formasi?: string;
  lokasi: string;
  sumber_url: string;
  [k: string]: unknown;
}

export interface MatchItem {
  row: FormasiRow;
  group: MatchGroup;
  alasan: string;
  peluang: PeluangLevel;
  peluangAlasan: string;
}

export interface GroupResult {
  total: number;
  items: MatchItem[];
}

export interface MatchMeta {
  totalRows: number;
  instansiCount: number;
  tahun?: number;
  event?: string;
  sumber_url?: string;
  fetched_at?: string;
}

export interface MatchResponse {
  prodi: { id: string; nama: string; rumpun: string } | null;
  notFound: boolean;
  groups: Record<MatchGroup, GroupResult>;
  meta?: MatchMeta;
}

export interface SearchOpts {
  limit?: number;
  offset?: number;
}

// Normalisasi input pengguna: lowercase, buang awalan jenjang (s1/s-1/d3/d-iii/s2 dll.),
// rapikan spasi & tanda baca.
export function normalizeJurusan(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/^(?:s[- ]?[123]|d[- ]?[1-4]|d[- ]?i{1,3})[\s.-]*/, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function findProdi(taxonomy: readonly Prodi[], input: string): Prodi | null {
  const q = normalizeJurusan(input);
  if (!q) return null;
  for (const p of taxonomy) {
    if (normalizeJurusan(p.nama) === q) return p;
  }
  for (const p of taxonomy) {
    for (const a of p.alias) {
      if (normalizeJurusan(a) === q) return p;
    }
  }
  return null;
}

const LEVEL_RE: Record<Exclude<JenjangFilter, "Semua">, RegExp> = {
  SMA: /\b(?:SMA|SMK|SLTA)\b/,
  D3: /\bD[- ]?III\b/,
  S1: /\bS[- ]?1\b/,
  S2: /\bS[- ]?2\b/,
};

export function jenjangMatches(raw: string, filter: JenjangFilter): boolean {
  // baris jenjang kosong (posisi spesialis) tidak pernah dibuang
  if (!raw || filter === "Semua") return true;
  return LEVEL_RE[filter].test(raw.toUpperCase());
}

export function labelJenjang(row: Pick<FormasiRow, "jenjang">): string {
  return row.jenjang ? row.jenjang : "Khusus/Spesialis";
}

// Estimasi peluang — heuristik transparan, bukan prediksi lolos.
// Poin = kuota (besar=baik) + kekhususan kualifikasi (sedikit prodi = sedikit pesaing).
export function estimasiPeluang(
  row: FormasiRow,
  group: MatchGroup,
): { peluang: PeluangLevel; peluangAlasan: string } {
  const kp = row.kuota >= 50 ? 3 : row.kuota >= 20 ? 2 : row.kuota >= 8 ? 1 : 0;
  const n = row.kualifikasi_normalized.length;
  const sp = group === "Terbuka" ? 0 : n <= 2 ? 2 : n <= 4 ? 1 : 0;
  const total = kp + sp;
  const peluang: PeluangLevel = total >= 4 ? "Tinggi" : total >= 2 ? "Sedang" : "Rendah";
  const peluangAlasan =
    `Skor ${total} = kuota ${row.kuota}(+${kp}) + kekhususan ${n} prodi(+${sp}).`;
  return { peluang, peluangAlasan };
}

const TERBUKA_FRASA = ["semua jurusan", "segala jurusan", "semua program studi"];

function isTerbuka(row: FormasiRow): boolean {
  const raw = (row.kualifikasi_raw || "").toLowerCase();
  return TERBUKA_FRASA.some((f) => raw.includes(f));
}

function mkItem(row: FormasiRow, group: MatchGroup, alasan: string): MatchItem {
  return { row, group, alasan, ...estimasiPeluang(row, group) };
}

export function matchFormasi(
  rows: readonly FormasiRow[],
  taxonomyIndex: ReadonlyMap<string, Prodi>,
  prodi: Prodi,
  filter: JenjangFilter,
  opts: SearchOpts = {},
): MatchResponse {
  const { limit = 50, offset = 0 } = opts;
  const filtered = rows.filter((r) => jenjangMatches(r.jenjang, filter));

  const exact: MatchItem[] = [];
  const rumpun: MatchItem[] = [];
  const terbuka: MatchItem[] = [];

  for (const row of filtered) {
    const norm = row.kualifikasi_normalized;
    if (norm.includes(prodi.id)) {
      exact.push(mkItem(row, "Exact", `Kualifikasi mencantumkan ${prodi.nama}`));
    } else if (
      norm.some((nid) => nid !== prodi.id && taxonomyIndex.get(nid)?.rumpun === prodi.rumpun)
    ) {
      rumpun.push(mkItem(row, "Rumpun", `Rumpun ${prodi.rumpun}`));
    } else if (isTerbuka(row)) {
      terbuka.push(mkItem(row, "Terbuka", "Terbuka untuk semua jurusan"));
    }
  }

  const pie = (arr: MatchItem[]): GroupResult => {
    arr.sort((a, b) => b.row.kuota - a.row.kuota);
    return { total: arr.length, items: arr.slice(offset, offset + limit) };
  };

  return {
    prodi: { id: prodi.id, nama: prodi.nama, rumpun: prodi.rumpun },
    notFound: false,
    groups: { Exact: pie(exact), Rumpun: pie(rumpun), Terbuka: pie(terbuka) },
  };
}

export interface MatchSummary {
  exact: number;
  rumpun: number;
  terbuka: number;
  totalBaris: number;
}

// Ringkasan jumlah kecocokan — diambil murni dari respons API (bukan hardcode),
// tampil di keadaan awal hasil, lepas dari pemilihan chip filter.
export function summarizeMatch(res: Pick<MatchResponse, "groups">): MatchSummary {
  const exact = res.groups.Exact.total;
  const rumpun = res.groups.Rumpun.total;
  const terbuka = res.groups.Terbuka.total;
  return { exact, rumpun, terbuka, totalBaris: exact + rumpun + terbuka };
}

export function suggesiTaxonomy(taxonomy: readonly Prodi[], input: string, max = 8): Prodi[] {
  const q = normalizeJurusan(input);
  if (!q) return [];
  const out: Prodi[] = [];
  for (const p of taxonomy) {
    const n = normalizeJurusan(p.nama);
    const aliasHit = p.alias.some((a) => normalizeJurusan(a).includes(q));
    if ((n.startsWith(q) || n.includes(q)) && !out.includes(p)) out.push(p);
    else if (aliasHit && !out.includes(p)) out.push(p);
    if (out.length >= max) break;
  }
  return out;
}
