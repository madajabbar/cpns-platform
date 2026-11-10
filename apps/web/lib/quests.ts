// Misi harian — quest log bergaya JRPG.
// - Reset per tanggal lokal (date string YYYY-MM-DD).
// - progres tercatat di objek progres yang sama (ikut sinkron server).
// - XP bonus kecil saat misi tuntas (kosmetik level, bukan nilai).
import type { BattleResult } from "./types";

export type QuestKind =
  | "battle_drill"
  | "answer_correct"
  | "fix_remedial"
  | "boss_attempt"
  | "answer_total";

export interface DailyMission {
  kind: QuestKind;
  label: string;
  target: number;
  progress: number;
  done: boolean;
}

export interface QuestState {
  date: string;
  missions: DailyMission[];
}

export const QUEST_XP_BONUS = 20;

type Template = Omit<DailyMission, "progress" | "done">;

const TEMPLATES: Template[] = [
  { kind: "battle_drill", label: "Selesaikan 1 battle drill", target: 1 },
  { kind: "answer_correct", label: "Jawab 10 soal dengan benar", target: 10 },
  { kind: "fix_remedial", label: "Perbaiki 3 soal di Kamp Perbaikan", target: 3 },
  { kind: "boss_attempt", label: "Hadapi Bos Besar", target: 1 },
  { kind: "answer_total", label: "Jawab 20 soal", target: 20 },
];

export function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86400000);
}

/** Kocok daftar misi per tanggal (deterministik, berputar harian). */
export function questsForDate(dateStr: string): QuestState {
  const d = new Date(dateStr + "T00:00:00");
  const start = dayOfYear(d) % TEMPLATES.length;
  const missions: DailyMission[] = [];
  for (let i = 0; i < 3; i++) {
    const t = TEMPLATES[(start + i) % TEMPLATES.length];
    missions.push({ ...t, progress: 0, done: false });
  }
  return { date: dateStr, missions };
}

/** Misi harian terkini (regenerasi bila tanggal berganti). */
export function currentQuests(state?: QuestState): QuestState {
  const today = todayStr();
  if (state && state.date === today) return state;
  return questsForDate(today);
}

function increment(kind: QuestKind, r: BattleResult): number {
  switch (kind) {
    case "battle_drill":
      return r.mode === "drill" ? 1 : 0;
    case "answer_correct":
      return r.totalBenar;
    case "fix_remedial":
      return r.mode === "remedial" ? r.totalBenar : 0;
    case "boss_attempt":
      return r.mode === "boss" ? 1 : 0;
    case "answer_total":
      return r.answered.length;
  }
}

/** Terapkan hasil battle ke misi; bonus XP untuk misi yang baru tuntas. */
export function applyBattleToQuests(
  state: QuestState,
  r: BattleResult,
): { quests: QuestState; bonusXp: number } {
  let bonusXp = 0;
  const missions = state.missions.map((m) => {
    if (m.done) return m;
    const progress = Math.min(m.target, m.progress + increment(m.kind, r));
    const done = progress >= m.target;
    if (done) bonusXp += QUEST_XP_BONUS;
    return { ...m, progress, done };
  });
  return { quests: { ...state, missions }, bonusXp };
}
