import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Irisan 2 · Peta Nusantara — Pilih Duniamu + Peta Perjalanan.
// Asersi string sumber (render check tanpa jsdom), konsisten dgn layout.test.
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const dunia = read("components/DuniaClient.tsx");
const peta = read("components/PetaClient.tsx");
const landing = read("components/LandingClient.tsx");
const tokens = read("app/tokens.css");

// I-2.1 Pilih Duniamu: empat kartu dunia.
for (const label of ["Dunia CPNS", "Dunia UTBK-SNBT", "Dunia PPPK", "Tes Bahasa Inggris"]) {
  assert.ok(dunia.includes(label), `I-2.1: kartu dunia harus ada — ${label}`);
}

// Badge status: Live · Gratis vs Segera Hadir.
assert.ok(dunia.includes("Live · Gratis"), "I-2.1: badge Live · Gratis harus ada");
assert.ok(dunia.includes("Segera Hadir"), "I-2.1: badge Segera Hadir harus ada");
assert.ok(dunia.includes("Gratis Semuanya") || dunia.includes("gratis semuanya"), "I-2.1: pesan gratis semuanya harus ada");

// Stempel langkah + judul.
assert.ok(dunia.includes("Pilih Duniamu"), "I-2.1: judul Pilih Duniamu harus ada");
assert.ok(dunia.includes("Langkah 1"), "I-2.1: stempel Langkah 1 harus ada");

// Navigasi dunia live.
assert.ok(dunia.includes('target: "/formasi"'), "I-2.1: CPNS menuju pencarian formasi");
assert.ok(dunia.includes('target: "/dunia/utbk"'), "I-2.1: UTBK menuju pintu battle");

// Tidak ada elemen berbayar.
assert.ok(!dunia.includes("Premium"), "I-2.1: tanpa elemen Premium");
assert.ok(!dunia.includes("harga"), "I-2.1: tanpa kata harga");

// I-2.2 Peta Perjalanan: 7 simpul.
for (const nama of ["Pelabuhan Awal", "Hutan Wawasan", "Pegunungan Logika", "Pasar Karakter", "Jembatan SKD", "Gerbang Bos Try Out", "Kota Formasi Impian"]) {
  assert.ok(peta.includes(nama), `I-2.2: simpul harus ada — ${nama}`);
}

// Status per simpul.
assert.ok(peta.includes("LULUS"), "I-2.2: stempel LULUS untuk simpul selesai");
assert.ok(peta.includes("KAMU DI SINI"), "I-2.2: penanda utama aktif");
assert.ok(peta.includes("BERIKUTNYA"), "I-2.2: penanda berikutnya");
assert.ok(peta.includes("TERKUNCI"), "I-2.2: penanda terkunci");
assert.ok(peta.includes("BOS MULTI-FASE"), "I-2.2: penanda bos");

// Rute SVG putus-putus + papan.
assert.ok(peta.includes("strokeDasharray"), "I-2.2: rute putus-putus harus ada");

// Kak Nara pemandu peta.
assert.ok(peta.includes("Kak Nara, pemandu petamu"), "I-2.2: bar Kak Nara harus ada");
assert.ok(peta.includes("Pegunungan Logika"), "I-2.2: default simpul aktif Pegunungan Logika");

// CTA: aktif ke battle TIU, tujuan akhir ke formasi.
assert.ok(peta.includes("Lanjut Battle TIU"), "I-2.2: CTA simpul aktif ke battle TIU");
assert.ok(peta.includes("Berburu Formasi 2026"), "I-2.2: CTA Kota Formasi ke pencarian formasi");

// Gratis tanpa gerbang berbayar.
assert.ok(peta.includes("tanpa gerbang berbayar"), "I-2.2: pesan tanpa gerbang berbayar harus ada");
assert.ok(!peta.includes("Premium"), "I-2.2: tanpa elemen Premium");

// I-2.3 landing: CTA sekunder + nav menunjuk /peta-perjalanan.
assert.ok(landing.includes('href="/peta-perjalanan"'), "I-2.3: nav/CTA landing menunjuk /peta-perjalanan");

// I-2.4 token tersedia untuk komponen baru.
for (const token of ["--a", "--bubble", "--shadow-card", ".btn-primary", ".stamp", ".badge-live", ".chip"]) {
  assert.ok(tokens.includes(token), `I-2.4: token wajib harus ada — ${token}`);
}


// Catatan Segera Hadir tidak menggandakan kata "Dunia".
assert.ok(!dunia.includes("Dunia ${w.nama}"), "I-2.1: catatan Segera Hadir tanpa 'Dunia Dunia'");
assert.ok(dunia.includes('"PPPK"') && dunia.includes('"Bahasa Inggris"'), "I-2.1: nama pendek dunia Segera Hadir");

// Nav Peta punya style sendiri (kelas dn-* tidak bocor dari DuniaClient).
assert.ok(peta.includes(".dn-links {"), "I-2.2: style nav peta harus terdefinisi");

console.log("iris2.test: ALL PASS");
