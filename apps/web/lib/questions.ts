import type { Question } from "./types";

/**
 * Helper murni soal — TIDAK lagi memuat bundel soal lokal.
 *
 * D-SIT-6: bundel soal (beserta kunci jawaban & pembahasan) TIDAK boleh masuk
 * build web. Satu-satunya sumber penyajian soal battle adalah API
 * GET /battle/questions (JWT, gerbang kuota/entitlement server-side).
 * Fungsi-fungsi pemilih pool (drill/boss/remedial) dihapus — klien hanya
 * menerima soal yang sudah disaring server.
 */

export type TryoutId = 1 | 2;

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function isCorrect(q: Question, chosen: string): boolean {
  return chosen === q.kunci_jawaban;
}

// bobot HP soal sudah ada di field q.hp (10/20/35).
export function counterDamage(q: Question): number {
  return q.hp >= 35 ? 15 : q.hp >= 20 ? 10 : 5;
}

export function chosenScore(q: Question, chosen: string): number {
  const opt = q.opsi.find((o) => o.kunci === chosen);
  return opt ? opt.skor : 0;
}
