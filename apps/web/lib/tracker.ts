// Tracker formasi — logika murni (tanpa localStorage/DOM), mudah diuji unit.

import { GUEST_NS } from "./namespace";

export const TRACKER_KEY = "misinip_tracker_v1";
export const TRACKER_MAX = 3;

/** Kunci storage tracker per namespace — guest pakai kunci legacy. */
export function trackerStorageKey(ns: string): string {
  return ns === GUEST_NS ? TRACKER_KEY : `${TRACKER_KEY}:${ns}`;
}

export type StatusTracker =
  | "Belum dilamar"
  | "Berkas disiapkan"
  | "Terdaftar SSCASN"
  | "SKD"
  | "SKB"
  | "Selesai";

export const STATUS_TRACKER: readonly StatusTracker[] = [
  "Belum dilamar",
  "Berkas disiapkan",
  "Terdaftar SSCASN",
  "SKD",
  "SKB",
  "Selesai",
];

export interface TrackerSnapshot {
  jabatan: string;
  instansi: string;
  unit_penempatan: string;
  lokasi: string;
  kuota: number;
  jenjang: string;
  kualifikasi_raw: string;
  sumber_url: string;
  group: string;
}

export interface TrackerEntry {
  id: string;
  status: StatusTracker;
  savedAt: string;
  snapshot: TrackerSnapshot;
}

export function addTrackerEntry(
  entries: readonly TrackerEntry[],
  entry: TrackerEntry,
): { entries: TrackerEntry[]; error?: string } {
  if (entries.some((e) => e.id === entry.id)) {
    return { entries: [...entries], error: "Formasi ini sudah ada di tracker." };
  }
  if (entries.length >= TRACKER_MAX) {
    return {
      entries: [...entries],
      error: `Tracker gratis maksimal ${TRACKER_MAX} formasi. Hapus salah satu untuk menyimpan yang baru.`,
    };
  }
  return { entries: [...entries, entry] };
}

export function setTrackerStatus(
  entries: readonly TrackerEntry[],
  id: string,
  status: StatusTracker,
): TrackerEntry[] {
  return entries.map((e) => (e.id === id ? { ...e, status } : e));
}

export function removeTrackerEntry(
  entries: readonly TrackerEntry[],
  id: string,
): TrackerEntry[] {
  return entries.filter((e) => e.id !== id);
}
