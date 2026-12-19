import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Irisan 3 Peta Nusantara: Pencarian Formasi 2026 (IOFI-20261219-04).
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const fs = read("components/FormasiSearch.tsx");
const page = read("app/formasi/page.tsx");

// Kepala + copy persis spec.
for (const t of [
  "Fitur Unggulan · Publik, Tanpa Login",
  "Berburu Formasi 2026",
  "Ada 28.683 formasi CPNS 2026 resmi SSCASN. Ketik atau pilih jurusanmu — matcher",
  "akan menunjukkan formasi yang cocok, kuota, dan instansinya.",
  "Cari Formasi",
]) assert.ok(fs.includes(t), `I-3.1 copy spec hilang: ${t}`);

// Chip jurusan persis spec, aktif terracotta lewat .chip-active token.
for (const c of ["Semua Jurusan", "Hukum", "Akuntansi", "Teknik Informatika", "Kesehatan Masyarakat", "Pendidikan Guru"])
  assert.ok(fs.includes(`"${c}"`), `I-3.2 chip hilang: ${c}`);
assert.ok(fs.includes("chip-active"), "I-3.2 chip aktif harus memakai .chip-active");

// Input pill panel2 min-height 52.
assert.ok(fs.includes("minHeight: 52"), "I-3.3 input/tombol min-height 52");
assert.ok(fs.includes('borderRadius: "var(--pill)"'), "I-3.3 input pill token");

// Kartu hasil: sub Penempatan, chip kuota asli (bukan contoh mockup).
assert.ok(fs.includes("Penempatan {row.lokasi"), "I-3.4 sub Penempatan lokasi");
assert.ok(fs.includes("Kuota: {row.kuota} formasi"), "I-3.4 chip kuota asli");
assert.ok(!fs.includes("Kuota contoh"), "I-3.4 contoh mockup jangan dibawa");
assert.ok(!fs.includes("di mockup ini"), "I-3.4 teks mockup jangan dibawa");

// Disclaimer + label 2026 tetap tampil.
assert.ok(fs.includes("Bukan situs resmi BKN. Pendaftaran sah hanya di sscasn.bkn.go.id."), "I-3.5 disclaimer BKN");
assert.ok(page.includes("28.683"), "I-3.5 metadata 28.683 tetap");

// Gratis semuanya: tanpa gerbang iklan/premium di halaman ini.
assert.ok(!/premium/i.test(fs), "I-3.6 tidak ada Premium di /formasi");
assert.ok(!fs.includes("InterstitialAdModal"), "I-3.6 tidak ada interstitial iklan");
assert.ok(!fs.includes("shouldShowInterstitial"), "I-3.6 pencarian langsung jalan");

// Matcher/API tidak disentuh: endpoint + parameter sama persis.
assert.ok(fs.includes("/api/formasi-match?"), "I-3.7 endpoint matcher tetap");
assert.ok(fs.includes('limit: "50"'), "I-3.7 limit matcher tetap");

console.log("iris3.test: ALL PASS");
