export const CPNS_SUBTES = ["TWK", "TIU", "TKP"] as const;
export type CPNSSubtes = (typeof CPNS_SUBTES)[number];

export const UTBK_SUBTES = ["PU", "PPU", "PBM", "PK", "LBI", "LBIng", "PM"] as const;
export type UTBKSubtes = (typeof UTBK_SUBTES)[number];

export type Subtes = CPNSSubtes | UTBKSubtes;

// Daftar subtes per track — sumber struktur tampilan & penilaian.
export const SUBTES_PER_TRACK: Record<string, readonly Subtes[]> = {
  cpns: CPNS_SUBTES,
  utbk: UTBK_SUBTES,
};

export interface Option {
  kunci: string;
  teks: string;
}

export interface Question {
  id: string;
  subtes: Subtes;
  topik: string;
  kesulitan: string;
  hp: number;
  pertanyaan: string;
  opsi: Option[];
  kunci_jawaban: string;
  pembahasan: string;
}

// ambang lulus per subtes — khusus track cpns (SKD).
export const AMBANG: Record<CPNSSubtes, number> = {
  TWK: 65,
  TIU: 80,
  TKP: 166,
};

export type Mode = "drill" | "boss" | "remedial";

// ═══ Konfigurasi track PPPK (format CAT KepmenPANRB 347/2024) ═══

export const PPPK_SUBTES = ["TEKNIS", "MANJERIAL", "SOSIOKULTURAL", "WAWANCARA"] as const;
export type PPPKSubtes = (typeof PPPK_SUBTES)[number];

// Kompetensi manajerial — 8 aspek resmi (Diktum KELIMA BELAS huruf b Kepmen 347/2024).
export const PPPK_MANJERIAL_ASPEK = [
  "Integritas",
  "Kerja sama",
  "Komunikasi",
  "Orientasi pada hasil",
  "Pelayanan publik",
  "Pengembangan diri dan orang lain",
  "Mengelola perubahan",
  "Pengambilan keputusan",
] as const;

// Kompetensi sosial kultural — 4 aspek resmi (Diktum KELIMA BELAS huruf c).
export const PPPK_SOSIOKULTURAL_ASPEK = [
  "Kepekaan terhadap keberagaman",
  "Kemampuan berhubungan sosial",
  "Kepekaan terhadap pentingnya persatuan",
  "Empati",
] as const;

// Wawancara — 5 aspek integritas & moralitas (Diktum KELIMA BELAS huruf d).
export const PPPK_WAWANCARA_ASPEK = [
  "Kejujuran",
  "Komitmen",
  "Keadilan",
  "Etika",
  "Kepatuhan",
] as const;

// Spesifikasi subtes PPPK: jumlah soal + bobot resmi Kepmen 347/2024.
export const PPPK_SPEC: Record<PPPKSubtes, { jumlah: number; bobot: [number, number]; nama: string }> = {
  TEKNIS: { jumlah: 90, bobot: [5, 5], nama: "Kompetensi Teknis" },
  MANJERIAL: { jumlah: 25, bobot: [1, 4], nama: "Kompetensi Manajerial" },
  SOSIOKULTURAL: { jumlah: 20, bobot: [1, 5], nama: "Kompetensi Sosial Kultural" },
  WAWANCARA: { jumlah: 10, bobot: [1, 4], nama: "Wawancara Berbasis Komputer" },
};

// Durasi resmi (menit): kompetensi 120 gabungan + wawancara 10 terpisah.
export const PPPK_MENIT: Record<PPPKSubtes, number> = {
  TEKNIS: 120,
  MANJERIAL: 120,
  SOSIOKULTURAL: 120,
  WAWANCARA: 10,
};

// Skor maksimum per subtes & kumulatif 670.
export function pppkSkorMaks(subtes: PPPKSubtes): number {
  const s = PPPK_SPEC[subtes];
  return subtes === "MANJERIAL" || subtes === "SOSIOKULTURAL" || subtes === "WAWANCARA"
    ? s.jumlah * s.bobot[1]
    : s.jumlah * s.bobot[0];
}
export const PPPK_SKOR_MAKS_TOTAL = 670;

// Klaster jabatan fungsional untuk kompetensi teknis (bank soal per klaster).
export const PPPK_KLASTER = ["Pendidikan", "Kesehatan", "Teknis", "Pelaksana"] as const;

export interface ResultSubtes {
  subtes: Subtes;
  benar: number;
  salah: number;
  skor: number;
  // cpns: skor mentah dibandingkan ambang; utbk: skor skala estimasi 200-800.
  lolos: boolean;
}

export interface BattleResult {
  mode: Mode;
  track: string;
  questions: Question[];
  answered: {
    q: Question;
    chosen: string;
    correct: boolean;
    skor?: number;
    kunci_jawaban?: string;
    pembahasan?: string;
  }[];
  subtes: ResultSubtes[];
  totalBenar: number;
  totalSalah: number;
  xp: number;
  bossCleared: boolean;
  tryoutId?: number;
}
