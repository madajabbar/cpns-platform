import utbkSpec from "../data/utbk_spec.json";
import { SUBTES_PER_TRACK, type Subtes } from "./types";

export interface SubtesInfo {
  slug: Subtes;
  nama: string;
  count: number;
  minutes: number;
}

export interface TrackConfig {
  slug: string;
  scoring: "threshold" | "scaled";
  subtes: SubtesInfo[];
}

// Spesifikasi per track: struktur subtes + jumlah soal + durasi (menit).
// utbk membaca spec resmi dari content/utbk/spec.json (via bundle data).
const _utbk = utbkSpec as {
  scoring: string;
  subtes: { slug: string; nama: string; jumlah: number; durasiMenit: number }[];
};

export const TRACK_CONFIG: Record<string, TrackConfig> = {
  cpns: {
    slug: "cpns",
    scoring: "threshold",
    subtes: [
      { slug: "TWK", nama: "Wawasan Kebangsaan", count: 30, minutes: 0 },
      { slug: "TIU", nama: "Intelegensia Umum", count: 35, minutes: 0 },
      { slug: "TKP", nama: "Karakteristik Pribadi", count: 45, minutes: 0 },
    ],
  },
  utbk: {
    slug: "utbk",
    scoring: _utbk.scoring === "scaled" ? "scaled" : "threshold",
    subtes: _utbk.subtes.map((s) => ({
      slug: s.slug as Subtes,
      nama: s.nama,
      count: s.jumlah,
      minutes: s.durasiMenit,
    })),
  },
};

export function subtesFor(track: string): readonly Subtes[] {
  return SUBTES_PER_TRACK[track] ?? SUBTES_PER_TRACK.cpns;
}

export function bossMinutes(track: string): number {
  const cfg = TRACK_CONFIG[track];
  if (!cfg) return 100;
  return cfg.subtes.reduce((sum, s) => sum + s.minutes, 0) || 100;
}

export function subtesNama(track: string, st: Subtes): string {
  const cfg = TRACK_CONFIG[track];
  return cfg?.subtes.find((s) => s.slug === st)?.nama ?? st;
}
