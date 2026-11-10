export type Subtes = "TWK" | "TIU" | "TKP";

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

// ambang lulus per subtes (versi v0)
export const AMBANG: Record<Subtes, number> = {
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
  lolos: boolean;
}

export interface BattleResult {
  mode: Mode;
  questions: Question[];
  answered: { q: Question; chosen: string; correct: boolean }[];
  subtes: ResultSubtes[];
  totalBenar: number;
  totalSalah: number;
  xp: number;
  bossCleared: boolean;
  tryoutId?: number;
}
