import { type PlayerProgress } from "./progress";
import type { BattleResult } from "./types";
import { towersFor, normalizeTag } from "./towers";
import { DEFAULT_TRACK } from "./tracks";

// Ambang data cukup: minimal 10 soal terjawab sebelum menampilkan angka.
export const ENOUGH_TOTAL = 10;
// Topik butuh minimal ini untuk layak di-ranking (hindari 1 soal menyesatkan).
export const MIN_TOPIC_ATTEMPTS = 2;

export interface SubtesStat {
  subtes: string;
  benar: number;
  salah: number;
  attempts: number;
  akurasi: number;
}

export interface TopicWeakness {
  floorKey: string;
  subtes: string;
  nama: string;
  benar: number;
  salah: number;
  attempts: number;
  akurasi: number;
}

export interface Analytics {
  total: number;
  enough: boolean;
  perSubtes: SubtesStat[];
  weakest: TopicWeakness[];
}

// Reverse index topik ternormalisasi → lantai (key + subtes + nama), per track.
function floorIndexFor(track: string): Record<string, { key: string; subtes: string; nama: string }> {
  const idx: Record<string, { key: string; subtes: string; nama: string }> = {};
  for (const tw of towersFor(track)) {
    for (const f of tw.floors) {
      for (const ex of [f.key, ...f.exact]) {
        idx[normalizeTag(ex)] = { key: f.key, subtes: tw.subtes, nama: f.nama };
      }
    }
  }
  return idx;
}

/** Gabungkan hasil pertempuran ke riwayat jawaban (per soal, simpan hasil terbaru). */
export function recordAnswers(p: PlayerProgress, r: BattleResult): PlayerProgress {
  const answers = { ...(p.answers ?? {}) };
  let changed = false;
  for (const a of r.answered) {
    const prev = answers[a.q.id];
    if (!prev || prev.correct !== a.correct) {
      answers[a.q.id] = { subtes: a.q.subtes, topik: a.q.topik, correct: a.correct };
      changed = true;
    }
  }
  return changed ? { ...p, answers } : p;
}

/**
 * Hitung analitik kelemahan dari riwayat jawaban:
 * akurasi per subtes + 3 topik terlemah (minimal MIN_TOPIC_ATTEMPTS percobaan).
 * `enough` false bila total < ENOUGH_TOTAL → tampilkan ajakan berlatih.
 */
export function computeAnalytics(p: PlayerProgress, track: string = DEFAULT_TRACK): Analytics {
  const tagToFloor = floorIndexFor(track);
  const entries = Object.values(p.answers ?? {});
  const total = entries.length;
  const enough = total >= ENOUGH_TOTAL;

  const subtesCount = new Map<string, { benar: number; salah: number }>();
  const topicCount = new Map<
    string,
    { topik: string; benar: number; salah: number }
  >();

  for (const e of entries) {
    const s = subtesCount.get(e.subtes) ?? { benar: 0, salah: 0 };
    if (e.correct) s.benar++;
    else s.salah++;
    subtesCount.set(e.subtes, s);

    const tag = normalizeTag(e.topik);
    const t = topicCount.get(tag) ?? { topik: e.topik, benar: 0, salah: 0 };
    if (e.correct) t.benar++;
    else t.salah++;
    topicCount.set(tag, t);
  }

  const perSubtes: SubtesStat[] = [...subtesCount.entries()].map(
    ([subtes, c]) => ({
      subtes,
      benar: c.benar,
      salah: c.salah,
      attempts: c.benar + c.salah,
      akurasi: c.benar / (c.benar + c.salah),
    }),
  );

  const weakest: TopicWeakness[] = [...topicCount.values()]
    .filter((t) => t.benar + t.salah >= MIN_TOPIC_ATTEMPTS)
    .map((t) => {
      const floor = tagToFloor[normalizeTag(t.topik)];
      return {
        floorKey: floor?.key ?? "",
        subtes: floor?.subtes ?? "",
        nama: floor?.nama ?? t.topik,
        benar: t.benar,
        salah: t.salah,
        attempts: t.benar + t.salah,
        akurasi: t.benar / (t.benar + t.salah),
      };
    })
    .sort((a, b) => a.akurasi - b.akurasi || b.attempts - a.attempts)
    .slice(0, 3);

  return { total, enough, perSubtes, weakest };
}
