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
  skor: number;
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
