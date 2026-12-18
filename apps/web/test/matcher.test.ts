import assert from "node:assert";
import { readFileSync } from "node:fs";
import {
  normalizeJurusan,
  findProdi,
  matchFormasi,
  jenjangMatches,
  labelJenjang,
  estimasiPeluang,
  summarizeMatch,
  type JenjangFilter,
  type FormasiRow,
  type Prodi,
} from "../lib/matcher";

const seed = JSON.parse(
  readFileSync(new URL("../data/formasi_2024_seed.json", import.meta.url), "utf8"),
) as FormasiRow[];
const taxonomy = JSON.parse(
  readFileSync(new URL("../data/jurusan_taxonomy.json", import.meta.url), "utf8"),
) as Prodi[];
const idx = new Map(taxonomy.map((p) => [p.id, p]));

// --- normalizeJurusan ---
assert.equal(normalizeJurusan("s1 sistem komputer"), "sistem komputer");
assert.equal(normalizeJurusan("Sistem Komputer"), "sistem komputer");
assert.equal(normalizeJurusan("S-1 SISTEM KOMPUTER"), "sistem komputer");
assert.equal(normalizeJurusan("D-III KEHUTANAN"), "kehutanan");
assert.equal(normalizeJurusan("  S-2   ILMU KOMPUTER  "), "ilmu komputer");

// --- findProdi ---
const p1 = findProdi(taxonomy, "Sistem Komputer");
assert.ok(p1, "prodi Sistem Komputer harus ditemukan");
assert.equal(p1!.id, "sistem-komputer");
const p2 = findProdi(taxonomy, "s1 sistem komputer");
assert.ok(p2);
assert.equal(p2!.id, p1!.id, "awalan s1 menghasilkan prodi sama");
assert.equal(findProdi(taxonomy, "xyz-tidak-ada"), null);

// --- matchFormasi: Sistem Komputer ---
function fmt(q: string) {
  const prodi = findProdi(taxonomy, q);
  assert.ok(prodi, `prodi untuk '${q}' harus ditemukan`);
  return matchFormasi(seed, idx, prodi!, "Semua");
}

const r = fmt("Sistem Komputer");
assert.ok(r.prodi);

// Exact TIDAK kosong & semua memuat formasi yang raw-nya menyebut Sistem Komputer
assert.ok(r.groups.Exact.items.length > 0, "kelompok Exact tidak boleh kosong");
for (const it of r.groups.Exact.items) {
  assert.ok(
    it.row.kualifikasi_normalized.includes("sistem-komputer"),
    "setiap Exact memuat id prodi",
  );
  assert.ok(
    (it.row.kualifikasi_raw || "").toLowerCase().includes("sistem komputer"),
    "raw menyebut Sistem Komputer",
  );
}

// Terurut kuota terbesar dulu
const sorted = (arr: { row: { kuota: number } }[]) => {
  for (let i = 1; i < arr.length; i++) {
    assert.ok(arr[i - 1].row.kuota >= arr[i].row.kuota, "urut kuota menurun");
  }
};
sorted(r.groups.Exact.items);
sorted(r.groups.Rumpun.items);

// Rumpun memuat formasi berkualifikasi Teknik Informatika / Ilmu Komputer
assert.ok(r.groups.Rumpun.items.length > 0, "kelompok Rumpun tidak boleh kosong");
const hasTIorIK = r.groups.Rumpun.items.some((it) =>
  it.row.kualifikasi_normalized.includes("teknik-informatika") ||
  it.row.kualifikasi_normalized.includes("ilmu-komputer"),
);
assert.ok(hasTIorIK, "rumpun memuat Teknik Informatika / Ilmu Komputer");

// input 's1 sistem komputer' hasil sama
assert.deepStrictEqual(fmt("s1 sistem komputer"), r, "awalan tidak mengubah hasil");

// --- jenjang ---
assert.equal(jenjangMatches("", "S1"), true, "jenjang kosong selalu tampil");
assert.equal(jenjangMatches("D-III", "D3"), true);
assert.equal(jenjangMatches("D-III", "S1"), false);
assert.equal(jenjangMatches("S-1", "S1"), true);
assert.equal(jenjangMatches("S-2; SMA", "SMA"), true);
assert.equal(jenjangMatches("S-2; SMA", "S2"), true);
assert.equal(jenjangMatches("SPESIALIS/DOKTER", "S2"), false);
assert.equal(labelJenjang({ jenjang: "" }), "Khusus/Spesialis");
assert.equal(labelJenjang({ jenjang: "S-1" }), "S-1");

// --- estimasi peluang ---
const mkRow = (q: number, n: number): FormasiRow =>
  ({
    id: "x",
    instansi: "I",
    unit_penempatan: "",
    jabatan: "",
    jenis_jabatan: "",
    kuota: q,
    jenjang: "S-1",
    kualifikasi_raw: "raw",
    kualifikasi_normalized: Array(n).fill("x"),
    lokasi: "",
    sumber_url: "",
  }) as FormasiRow;
assert.equal(estimasiPeluang(mkRow(60, 1), "Exact").peluang, "Tinggi");
assert.equal(estimasiPeluang(mkRow(50, 1), "Terbuka").peluang, "Sedang");
assert.equal(estimasiPeluang(mkRow(1, 20), "Exact").peluang, "Rendah");

// --- D-SIT-3: ringkasan jumlah hasil (diambil dari respons API, bukan hardcode) ---
// Data ringkasan tampil di keadaan awal hasil, lepas dari chip filter.
const s = summarizeMatch(r);
assert.equal(s.exact, r.groups.Exact.total);
assert.equal(s.rumpun, r.groups.Rumpun.total);
assert.equal(s.terbuka, r.groups.Terbuka.total);
assert.equal(s.totalBaris, s.exact + s.rumpun + s.terbuka);
// data saat ini: Exact 49, Rumpun 1.032, total baris 1.081
assert.equal(s.exact, 49);
assert.equal(s.rumpun, 1032);
assert.equal(s.totalBaris, 1081);
// implement infra jenjang tidak mengubah sumber angka (summarizeMatch tidak punya state)
assert.deepStrictEqual(summarizeMatch(fmt("Sistem Komputer")), s);

// --- Data 2026: seed baru + kasus wajib ---
const seed2026 = JSON.parse(
  readFileSync(new URL("../data/formasi_2026_seed.json", import.meta.url), "utf8"),
) as FormasiRow[];
assert.ok(seed2026.length >= 28000, `seed 2026 >= 28k baris (dapat ${seed2026.length})`);

function fmt26(q: string, filter: JenjangFilter = "Semua") {
  const prodi = findProdi(taxonomy, q);
  assert.ok(prodi, `prodi '${q}' harus ditemukan di taksonomi`);
  return matchFormasi(seed2026, idx, prodi!, filter);
}

// S-1 Sistem Komputer exact -> Sandiman Kejaksaan kuota 226 & Auditor BPKP kuota 225, UMUM
const pSK = findProdi(taxonomy, "S-1 Sistem Komputer");
assert.ok(pSK, "prodi S-1 Sistem Komputer ditemukan");
assert.equal(pSK!.id, "sistem-komputer");
const r26 = fmt26("S-1 Sistem Komputer");
assert.ok(r26.groups.Exact.total > 0, "Exact 2026 tidak kosong");
const sandiman = r26.groups.Exact.items.find(
  (it) => it.row.jabatan.toUpperCase().includes("SANDIMAN") && it.row.jenis_formasi === "UMUM",
);
const auditor = r26.groups.Exact.items.find(
  (it) => it.row.jabatan.toUpperCase().includes("AUDITOR") && it.row.jenis_formasi === "UMUM",
);
assert.ok(sandiman, "Sandiman Kejaksaan ada di Exact UMUM (2026)");
assert.ok(auditor, "Auditor BPKP ada di Exact UMUM (2026)");
assert.equal(sandiman!.row.kuota, 226, "Sandiman Kejaksaan kuota 226");
assert.equal(auditor!.row.kuota, 225, "Auditor BPKP kuota 225");

// Exact hanya memuat baris yang kualifikasinya menyebut prodi terkait
for (const it of r26.groups.Exact.items) {
  assert.ok(
    it.row.kualifikasi_normalized.includes("sistem-komputer"),
    "Exact 2026 memuat id sistem-komputer",
  );
}

// Rumpun tetap masuk akal
assert.ok(r26.groups.Rumpun.total > 0, "Rumpun 2026 tidak kosong");

console.log("matcher.test 2026: ALL PASS");
