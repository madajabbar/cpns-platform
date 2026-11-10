// Struktur lantai menara per track — taksonomi materi per subtes.
// cpns: source struktur docs/10_RISET_PEMBANGUNAN_DAN_TAKSONOMI.md
// utbk: struktur 7 subtes resmi SNBT (kisi-kisi SNPMB) — topik orisinal.
import type { Question, Subtes } from "./types";
import { allQuestions, shuffle } from "./questions";
import { DEFAULT_TRACK } from "./tracks";

export interface Floor {
  key: string; // id topik kanonik (dipakai di URL & filter)
  nama: string; // nama lantai = subopik
  musuh: string; // nama musuh JRPG lantai ini
  menara: string; // nama menara induk
  deskripsi: string;
  exact: string[]; // nilai topik ternormalisasi yang memenuhi lantai ini
}

export interface Tower {
  subtes: Subtes;
  nama: string;
  tagline: string;
  floors: Floor[];
}

/** Normalisasi label topik: huruf kecil, hanya alfanumerik. */
export function normalizeTag(s: string): string {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export const TOWERS: Tower[] = [
  {
    subtes: "TWK",
    nama: "Menara Cinta Tanah Air",
    tagline: "Wawasan kebangsaan",
    floors: [
      { key: "nasionalisme", nama: "Nasionalisme", musuh: "Prajurit Apatis", menara: "Menara Cinta Tanah Air", deskripsi: "Identitas nasional, sejarah perjuangan, wawasan nusantara.", exact: ["nasionalisme"] },
      { key: "integritas", nama: "Integritas", musuh: "Golem Plagiat", menara: "Menara Keteguhan Hati", deskripsi: "Komitmen, ketulusan, anti-korupsi, konsistensi ucap-tindak.", exact: ["integritas"] },
      { key: "bela-negara", nama: "Bela Negara", musuh: "Serdadu Ragu", menara: "Menara Benteng Pertahanan", deskripsi: "Lima nilai dasar bela negara, ancaman militer & non-militer.", exact: ["belanegara"] },
      { key: "pilar-negara", nama: "Pilar Negara", musuh: "Gargoyle Disintegrasi", menara: "Menara Empat Pilar", deskripsi: "Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika.", exact: ["pilarnegara"] },
      { key: "bahasa-negara", nama: "Bahasa Negara", musuh: "Imp Parafrase", menara: "Menara Bahasa Persatuan", deskripsi: "Bahasa persatuan, kata baku, kalimat efektif.", exact: ["bahasanegara"] },
    ],
  },
  {
    subtes: "TIU",
    nama: "Menara Aritmetika & Penalaran",
    tagline: "Intelegensia umum",
    floors: [
      { key: "verbal-analogi", nama: "Analogi Verbal", musuh: "Bajak Laut Metafora", menara: "Menara Perumpamaan", deskripsi: "Melihat kesamaan hubungan antar dua konsep/kata.", exact: ["verbalanalogi"] },
      { key: "verbal-silogisme", nama: "Silogisme", musuh: "Naga Premis Palsu", menara: "Menara Logika Deduktif", deskripsi: "Penarikan kesimpulan dari premis logis.", exact: ["verbalsilogisme"] },
      { key: "verbal-analitis", nama: "Analitis", musuh: "Raksasa Kesimpulan", menara: "Menara Penalaran Kasus", deskripsi: "Analisis struktur informasi untuk menarik kesimpulan.", exact: ["verbalanalitis"] },
      { key: "numerik-berhitung", nama: "Berhitung", musuh: "Djinn Operasi", menara: "Menara Aritmetika", deskripsi: "Operasi aritmetika dasar, pecahan, persen.", exact: ["numerikberhitung"] },
      { key: "numerik-deret", nama: "Deret Angka", musuh: "Kobold Deret", menara: "Menara Pola Bilangan", deskripsi: "Melanjutkan / menemukan pola barisan bilangan.", exact: ["numerikderet", "numerikderetangka"] },
      { key: "numerik-perbandingan", nama: "Perbandingan Kuantitatif", musuh: "Specter Perbandingan", menara: "Menara Timbangan Kuantitatif", deskripsi: "Membandingkan dua besaran.", exact: ["numerikperbandingan", "numerikperbandingankuantitatif"] },
      { key: "numerik-soal-cerita", nama: "Soal Cerita Numerik", musuh: "Troll Cerita", menara: "Menara Kisah Numerik", deskripsi: "Penerapan konsep matematika pada masalah kontekstual.", exact: ["numeriksoalcerita"] },
      { key: "figural-analogi-gambar", nama: "Analogi Gambar", musuh: "Mimik Figural", menara: "Menara Pantulan Gambar", deskripsi: "Hubungan/pola pada dua set gambar.", exact: ["figuralanalogigambar"] },
      { key: "figural-ketidaksamaan", nama: "Ketidaksamaan Figural", musuh: "Doppelgänger Beda", menara: "Menara Pencari Anomali", deskripsi: "Menemukan gambar yang berbeda/ganjil.", exact: ["figuralketidaksamaan"] },
      { key: "figural-serial", nama: "Serial Figural", musuh: "Gelatik Pola", menara: "Menara Deret Visual", deskripsi: "Melanjutkan deret/urutan gambar.", exact: ["figuralserial"] },
    ],
  },
  {
    subtes: "TKP",
    nama: "Menara Watak Abdi",
    tagline: "Karakteristik pribadi",
    floors: [
      { key: "pelayanan-publik", nama: "Pelayanan Publik", musuh: "Birokrat Dingin", menara: "Menara Abdi Masyarakat", deskripsi: "Orientasi pelayanan, empati, kepuasan masyarakat.", exact: ["pelayananpublik"] },
      { key: "jejaring-kerja", nama: "Jejaring Kerja", musuh: "Isolator", menara: "Menara Kolaborasi", deskripsi: "Kerja sama, kolaborasi lintas unit, peran tim.", exact: ["jejaringkerja"] },
      { key: "sosial-budaya", nama: "Sosial Budaya", musuh: "Diskriminator", menara: "Menara Keberagaman", deskripsi: "Menghargai keberagaman, adaptasi budaya, gotong royong.", exact: ["sosialbudaya"] },
      { key: "tik", nama: "Teknologi Informasi", musuh: "Buta Teknologi", menara: "Menara Digital", deskripsi: "Pemanfaatan TIK, literasi digital, keamanan informasi.", exact: ["tik", "teknologiinformasidankomunikasi"] },
      { key: "profesionalisme", nama: "Profesionalisme", musuh: "Gerombolan Malas", menara: "Menara Integritas Profesi", deskripsi: "Komitmen mutu, tanggung jawab, inisiatif, pengembangan diri.", exact: ["profesionalisme"] },
      { key: "anti-radikalisme", nama: "Anti-Radikalisme", musuh: "Sarang Intoleransi", menara: "Menara Moderasi", deskripsi: "Toleransi, moderasi, menolak paham radikal.", exact: ["antiradikalisme"] },
    ],
  },
];

export const UTBK_TOWERS: Tower[] = [
  {
    subtes: "PU",
    nama: "Menara Penalaran Umum",
    tagline: "Kemampuan berpikir logis & analitis",
    floors: [
      { key: "silogisme", nama: "Silogisme", musuh: "Naga Premis Palsu", menara: "Menara Penalaran Umum", deskripsi: "Menarik kesimpulan sah dari premis-premis.", exact: ["silogisme"] },
      { key: "analogi", nama: "Analogi", musuh: "Bajak Laut Metafora", menara: "Menara Penalaran Umum", deskripsi: "Menemukan kesamaan relasi antar dua konsep.", exact: ["analogi"] },
      { key: "analitis", nama: "Penalaran Analitis", musuh: "Raksasa Kesimpulan", menara: "Menara Penalaran Umum", deskripsi: "Analisis kondisi & relasi untuk menyimpulkan.", exact: ["analitis", "penalarananalitis"] },
      { key: "logika-proposisi", nama: "Logika Proposisi", musuh: "Imp Implikasi", menara: "Menara Penalaran Umum", deskripsi: "Nilai kebenaran, negasi, implikasi, kontrapositif.", exact: ["logikaproposisi"] },
    ],
  },
  {
    subtes: "PPU",
    nama: "Menara Pengetahuan Umum",
    tagline: "Pengetahuan lintas bidang",
    floors: [
      { key: "humaniora", nama: "Humaniora", musuh: "Arsiparis Humaniora", menara: "Menara Pengetahuan Umum", deskripsi: "Sejarah, sastra, filsafat, kebudayaan.", exact: ["humaniora"] },
      { key: "sosial", nama: "Sosial & Geografi", musuh: "Kartografer Sosial", menara: "Menara Pengetahuan Umum", deskripsi: "Geografi, ekonomi, sosiologi, kewarganegaraan.", exact: ["sosial"] },
      { key: "sains", nama: "Sains & Kebumian", musuh: "Golem Sains", menara: "Menara Pengetahuan Umum", deskripsi: "Biologi, fisika, kimia dasar, bumi & antariksa.", exact: ["sains"] },
      { key: "bahasa", nama: "Kebahasaan Umum", musuh: "Imp Ejaan", menara: "Menara Pengetahuan Umum", deskripsi: "Ragam bahasa, ejaan, istilah, kaidah kebahasaan.", exact: ["bahasa"] },
    ],
  },
  {
    subtes: "PBM",
    nama: "Menara Bacaan & Menulis",
    tagline: "Pemahaman wacana & kebahasaan",
    floors: [
      { key: "ide-pokok", nama: "Ide Pokok", musuh: "Raksasa Gagasan", menara: "Menara Bacaan & Menulis", deskripsi: "Menentukan gagasan utama paragraf/wacana.", exact: ["idepokok"] },
      { key: "simpulan", nama: "Simpulan", musuh: "Specter Inferensi", menara: "Menara Bacaan & Menulis", deskripsi: "Menyimpulkan isi teks secara logis.", exact: ["simpulan"] },
      { key: "makna-kata", nama: "Makna Kata", musuh: "Doppelgänger Leksikal", menara: "Menara Bacaan & Menulis", deskripsi: "Makna kata/istilah dalam konteks.", exact: ["maknakata"] },
      { key: "struktur-teks", nama: "Struktur Teks", musuh: "Arsitek Wacana", menara: "Menara Bacaan & Menulis", deskripsi: "Organisasi teks, kohesi, koherensi.", exact: ["strukturteks"] },
      { key: "ejaan-tatabahasa", nama: "Ejaan & Tata Bahasa", musuh: "Kobold Sintaksis", menara: "Menara Bacaan & Menulis", deskripsi: "Kalimat efektif, ejaan, perbaikan paragraf.", exact: ["ejaantatabahasa", "ejaan"] },
    ],
  },
  {
    subtes: "PK",
    nama: "Menara Kuantitatif",
    tagline: "Pengetahuan matematika dasar",
    floors: [
      { key: "bilangan", nama: "Bilangan", musuh: "Djinn Bilangan", menara: "Menara Kuantitatif", deskripsi: "Operasi bilangan bulat, pecahan, perpangkatan, akar.", exact: ["bilangan"] },
      { key: "aljabar", nama: "Aljabar", musuh: "Golem Aljabar", menara: "Menara Kuantitatif", deskripsi: "Ekspresi, persamaan, pertidaksamaan, fungsi.", exact: ["aljabar"] },
      { key: "geometri", nama: "Geometri", musuh: "Troll Sudut", menara: "Menara Kuantitatif", deskripsi: "Bangun datar & ruang, luas, volume, sudut.", exact: ["geometri"] },
      { key: "statistika-probabilitas", nama: "Statistika & Probabilitas", musuh: "Specter Rata-rata", menara: "Menara Kuantitatif", deskripsi: "Rata-rata, median, modus, peluang dasar.", exact: ["statistikaprobabilitas", "statistika"] },
    ],
  },
  {
    subtes: "LBI",
    nama: "Menara Literasi Bahasa Indonesia",
    tagline: "Teks sastra & informasi",
    floors: [
      { key: "teks-informasi", nama: "Teks Informasi", musuh: "Penjaga Arsip", menara: "Menara Literasi Bahasa Indonesia", deskripsi: "Pemahaman teks nonfiksi: eksposisi, artikel, laporan.", exact: ["teksinformasi"] },
      { key: "teks-sastra", nama: "Teks Sastra", musuh: "Penyair Rindu", menara: "Menara Literasi Bahasa Indonesia", deskripsi: "Cerpen, novel, puisi, drama.", exact: ["tekssastra"] },
      { key: "tema-majas", nama: "Tema & Majas", musuh: "Cermin Majas", menara: "Menara Literasi Bahasa Indonesia", deskripsi: "Amanat, suasana, dan bahasa kiasan.", exact: ["temamajas", "majas"] },
      { key: "rujukan-kebahasaan", nama: "Rujukan Kebahasaan", musuh: "Imp Rujukan", menara: "Menara Literasi Bahasa Indonesia", deskripsi: "Kata rujukan, kata ganti, makna leksikal.", exact: ["rujukankebahasaan"] },
    ],
  },
  {
    subtes: "LBIng",
    nama: "Menara Literasi Bahasa Inggris",
    tagline: "English reading comprehension",
    floors: [
      { key: "main-idea", nama: "Main Idea", musuh: "Archon of Meaning", menara: "Menara Literasi Bahasa Inggris", deskripsi: "Identifying the central idea of a passage.", exact: ["mainidea"] },
      { key: "inference", nama: "Inference", musuh: "Wraith of Implication", menara: "Menara Literasi Bahasa Inggris", deskripsi: "Drawing logical conclusions from a text.", exact: ["inference", "inferensi"] },
      { key: "vocabulary-context", nama: "Vocabulary in Context", musuh: "Doppelgänger Lexicon", menara: "Menara Literasi Bahasa Inggris", deskripsi: "Meaning of words/phrases from context.", exact: ["vocabularycontext"] },
      { key: "detail-info", nama: "Detail Information", musuh: "Sentinel of Facts", menara: "Menara Literasi Bahasa Inggris", deskripsi: "Locating specific information in a passage.", exact: ["detailinfo"] },
      { key: "reference", nama: "Reference", musuh: "Imp of Antecedent", menara: "Menara Literasi Bahasa Inggris", deskripsi: "What a pronoun/expression refers to.", exact: ["reference", "referensi"] },
    ],
  },
  {
    subtes: "PM",
    nama: "Menara Penalaran Matematika",
    tagline: "Matematika dalam konteks",
    floors: [
      { key: "pola-barisan", nama: "Pola & Barisan", musuh: "Kobold Barisan", menara: "Menara Penalaran Matematika", deskripsi: "Pola bilangan, barisan aritmetika/geometri.", exact: ["polabarisan"] },
      { key: "aritmetika-sosial", nama: "Aritmetika Sosial", musuh: "Troll Jual-Beli", menara: "Menara Penalaran Matematika", deskripsi: "Untung-rugi, bunga, diskon, pajak.", exact: ["aritmetikasosial"] },
      { key: "statistika", nama: "Statistika", musuh: "Specter Data", menara: "Menara Penalaran Matematika", deskripsi: "Penyajian data, ukuran pemusatan, diagram.", exact: ["statistika"] },
      { key: "peluang", nama: "Peluang", musuh: "Golem Probabilitas", menara: "Menara Penalaran Matematika", deskripsi: "Ruang sampel, peluang kejadian.", exact: ["peluang"] },
      { key: "aljabar-fungsi", nama: "Aljabar & Fungsi", musuh: "Djinn Fungsi", menara: "Menara Penalaran Matematika", deskripsi: "Fungsi linear, persamaan, pertidaksamaan.", exact: ["aljabarfungsi"] },
      { key: "bangun-ruang", nama: "Bangun Ruang", musuh: "Troll Kubus", menara: "Menara Penalaran Matematika", deskripsi: "Volume, luas permukaan, dimensi.", exact: ["bangunruang"] },
    ],
  },
];

// Daftar menara untuk track — cpns default.
export function towersFor(track: string): Tower[] {
  return track === "utbk" ? UTBK_TOWERS : TOWERS;
}

export function findFloor(key?: string, track: string = DEFAULT_TRACK): (Floor & { subtes: Subtes }) | undefined {
  if (!key) return undefined;
  for (const tw of towersFor(track)) {
    const f = tw.floors.find((x) => x.key === key);
    if (f) return { ...f, subtes: tw.subtes };
  }
  return undefined;
}

export function floorMatches(f: Floor, q: Question): boolean {
  const t = normalizeTag(q.topik || "");
  return f.exact.some((k) => t === k);
}

export function floorCount(f: Floor, track: string = DEFAULT_TRACK): number {
  return allQuestions(track).filter((q) => floorMatches(f, q)).length;
}

export function floorAvailable(f: Floor, track: string = DEFAULT_TRACK): boolean {
  return floorCount(f, track) > 0;
}

/** Soal terfokus lantai: filter pool by topik; jujur kosong bila belum ada tag. */
export function floorQuestions(f: Floor, track: string = DEFAULT_TRACK, n = 10): Question[] {
  return shuffle(allQuestions(track).filter((q) => floorMatches(f, q))).slice(0, n);
}
