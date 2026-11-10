import type { BattleResult } from "./types";
import type { QuestState } from "./quests";
import { levelFromXp } from "./battle";
import { DEFAULT_TRACK } from "./tracks";
import { GUEST_NS, currentNs } from "./namespace";
import { scheduleProgressSync } from "./progress-sync";

const LEGACY_KEY = "misinip_progress_v1";

// Kunci localStorage per track & per namespace. Guest (legacy) memakai
// kunci lama agar progres lama tidak hilang; akun memakai suffix :<userId>
// sehingga progres akun terisolasi dan tidak pernah terbaca akun lain.
function keyFor(ns: string, track: string): string {
  const base = track === DEFAULT_TRACK ? LEGACY_KEY : `${LEGACY_KEY}_${track}`;
  return ns === GUEST_NS ? base : `${base}:${ns}`;
}

export interface AnswerRec {
  subtes: string;
  topik: string;
  correct: boolean;
}

export interface PlayerProgress {
  name: string;
  xp: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  wrongIds: string[];
  lastBoss: BattleResult | null;
  quests?: QuestState; // misi harian (reset per tanggal lokal)
  plainMode?: boolean; // pilihan mode ujian polos
  updatedAt?: string; // stamp waktu tulis terakhir (untuk last-write-wins)
  answers?: Record<string, AnswerRec>; // riwayat jawaban per soal (untuk analitik)
  drillDay?: string; // YYYY-MM-DD terakhir kali kuota drill dipakai (gratis)
  drillUsed?: number; // jumlah soal drill yang dipakai pada drillDay
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

export const DEFAULT_PROGRESS: PlayerProgress = {
  name: "Pejuang",
  xp: 0,
  streak: 0,
  lastActiveDate: "",
  wrongIds: [],
  lastBoss: null,
};

export function loadProgress(
  track: string = DEFAULT_TRACK,
  ns: string = currentNs(),
): PlayerProgress {
  const key = keyFor(ns, track);
  if (typeof window === "undefined") return { ...DEFAULT_PROGRESS };
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(
  p: PlayerProgress,
  track: string = DEFAULT_TRACK,
  ns: string = currentNs(),
  opts: { push?: boolean } = {},
): void {
  if (typeof window === "undefined") return;
  const key = keyFor(ns, track);
  const stamped = { ...p, updatedAt: new Date().toISOString() };
  localStorage.setItem(key, JSON.stringify(stamped));
  // Terpusat: setiap simpan bermakna menjadwalkan dorongan ke server (debounce).
  // Penulis internal yang hanya menerapkan hasil sinkronisasi server memakai
  // { push: false } agar tidak memantulkan ulang data yang baru ditarik.
  if (opts.push !== false) scheduleProgressSync(track, stamped);
}

export function markActive(p: PlayerProgress): PlayerProgress {
  const t = today();
  if (p.lastActiveDate === t) return p;
  const diff = p.lastActiveDate ? daysBetween(p.lastActiveDate, t) : Infinity;
  let streak = diff === 1 ? p.streak + 1 : 1;
  if (p.lastActiveDate === "") streak = 1;
  return { ...p, lastActiveDate: t, streak };
}

export function addXp(p: PlayerProgress, xp: number): PlayerProgress {
  return { ...p, xp: p.xp + xp };
}

export function recordWrong(p: PlayerProgress, ids: string[]): PlayerProgress {
  const set = new Set([...p.wrongIds, ...ids]);
  return { ...p, wrongIds: [...set] };
}

export function clearWrong(p: PlayerProgress, ids: string[]): PlayerProgress {
  const set = new Set(ids);
  return { ...p, wrongIds: p.wrongIds.filter((id) => !set.has(id)) };
}

export function levelOf(p: PlayerProgress): number {
  return levelFromXp(p.xp);
}
