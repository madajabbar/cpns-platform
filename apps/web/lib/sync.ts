import { ApiError, apiFetch } from "./api";
import { hasLocalProgress, getToken } from "./auth";
import {
  loadProgress,
  saveProgress,
  type PlayerProgress,
} from "./progress";
import { DEFAULT_TRACK, TRACK_META, isLive } from "./tracks";
import {
  trackerStorageKey,
  type TrackerEntry,
} from "./tracker";
import {
  GUEST_NS,
  currentNs,
  isMigrated,
  markMigrated,
} from "./namespace";

const TRACKER_MAX = 3;

function ts(v?: string): number {
  return v ? new Date(v).getTime() : 0;
}

export interface ServerProgress {
  data: unknown;
  updatedAt?: string;
}

/**
 * Last-write-wins untuk progres. Sisi dengan updatedAt lebih baru menang;
 * tie → server. Data kosong (ts=0) kalah.
 */
export function mergeProgress(
  local: PlayerProgress,
  serverData: unknown,
  serverUpdatedAt?: string,
  track: string = DEFAULT_TRACK,
): { winner: PlayerProgress; source: "local" | "server" } {
  const server = (serverData ?? {}) as Partial<PlayerProgress>;
  const serverTs = ts(server.updatedAt ?? serverUpdatedAt);
  const localTs = ts(local.updatedAt);
  if (localTs > serverTs) {
    return { winner: local, source: "local" };
  }
  return { winner: { ...loadProgress(track), ...server }, source: "server" };
}

/**
 * Rencana merge tracker: entri lokal yang belum ada di server → POST;
 * status beda & lokal lebih baru → PATCH. (Penghapusan lokal tidak
 * direplikasi ke server — keterbatasan v1.)
 */
export function planTrackerMerge(
  local: TrackerEntry[],
  server: TrackerEntry[],
): { toCreate: TrackerEntry[]; toPatch: { id: string; status: string }[] } {
  const serverById = new Map(server.map((e) => [e.id, e]));
  const toCreate: TrackerEntry[] = [];
  const toPatch: { id: string; status: string }[] = [];
  for (const le of local) {
    const se = serverById.get(le.id);
    if (!se) {
      toCreate.push(le);
    } else if (se.status !== le.status && ts(le.savedAt) >= ts(se.savedAt)) {
      toPatch.push({ id: le.id, status: le.status });
    }
  }
  return { toCreate, toPatch };
}

export interface SyncReport {
  progressSource: "none" | "local" | "server";
  trackerCreated: number;
  trackerPatched: number;
}

// PUT progres server utk sebuah track — lib menyebut track eksplisit.
const progressUrl = (track: string) =>
  `/me/progress?track=${encodeURIComponent(track)}`;

export async function putProgressRemote(
  token: string,
  p: PlayerProgress,
  track: string = DEFAULT_TRACK,
): Promise<void> {
  await apiFetch(progressUrl(track), { method: "PUT", token, body: p });
}

function readLocalTrackers(ns: string): TrackerEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(trackerStorageKey(ns));
    return raw ? (JSON.parse(raw) as TrackerEntry[]) : [];
  } catch {
    return [];
  }
}

function writeLocalTrackers(entries: TrackerEntry[], ns: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(trackerStorageKey(ns), JSON.stringify(entries));
}

/**
 * Jalankan sinkronisasi setelah login (hanya untuk akun — tamu tak dipanggil):
 *  - progres: migrasi dari namespace GUEST terjadi TEPAT SATU KALI per akun
 *    per perangkat (saat server kosong & belum-termigrasi). Setelah itu
 *    last-write-wins hanya berjalan di dalam namespace akun yang sama;
 *    namespace akun lain tidak pernah jadi sumber migrasi/merge.
 *  - tracker: sumber migrasi (sekali) = tracker guest; selanjutnya merge
 *    dalam namespace akun, lalu tarik daftar final server ke lokal akun.
 */
export async function syncAfterLogin(): Promise<SyncReport> {
  const token = getToken();
  const report: SyncReport = {
    progressSource: "none",
    trackerCreated: 0,
    trackerPatched: 0,
  };
  if (!token) return report;

  const ns = currentNs();
  if (ns === GUEST_NS) return report; // tanpa identitas → tanpa sinkronisasi
  const migrated = isMigrated(ns);

  // ---- PROGRESS (loop tiap track live) ----
  const liveTracks = TRACK_META.filter(isLive).map((t) => t.slug);
  for (const track of liveTracks) {
    const url = progressUrl(track);
    let serverProgress: ServerProgress | null = null;
    let serverEmpty = false;
    try {
      serverProgress = await apiFetch<ServerProgress>(url, { token });
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) serverEmpty = true;
      else throw e;
    }

    if (serverEmpty) {
      // Migrasi SATU KALI: hanya dari namespace guest, hanya bila belum
      // termigrasi utk akun ini. Account lain tidak pernah jadi sumber.
      if (!migrated) {
        const guest = loadProgress(track, GUEST_NS);
        if (hasLocalProgress(guest)) {
          await putProgressRemote(token, guest, track);
          report.progressSource = "local";
        }
      }
    } else if (serverProgress) {
      const local = loadProgress(track, ns);
      const { winner, source } = mergeProgress(
        local,
        serverProgress.data,
        serverProgress.updatedAt,
        track,
      );
      if (source === "local") {
        await putProgressRemote(token, winner, track);
        report.progressSource = "local";
      } else {
        saveProgress(winner, track, ns);
        // lokal lebih signifikan (migrasi naik) — jangan ditimpa 'server'
        if (report.progressSource !== "local") report.progressSource = "server";
      }
    }
  }

  // ---- TRACKER ----
  let serverTrackers: TrackerEntry[] = [];
  try {
    serverTrackers = await apiFetch<TrackerEntry[]>("/me/tracker", { token });
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 404)) throw e;
  }

  // Sumber lokal: guest bila belum termigrasi & server kosong (migrasi);
  // selain itu namespace akun.
  const srcTrackers =
    !migrated && serverTrackers.length === 0
      ? readLocalTrackers(GUEST_NS)
      : readLocalTrackers(ns);

  const plan = planTrackerMerge(srcTrackers, serverTrackers);
  const allowedNew = Math.max(0, TRACKER_MAX - serverTrackers.length);
  for (const c of plan.toCreate.slice(0, allowedNew)) {
    try {
      await apiFetch("/me/tracker", {
        method: "POST",
        token,
        body: {
          formasi_id: c.id,
          status: c.status,
          snapshot: c.snapshot,
        },
      });
      report.trackerCreated += 1;
    } catch {
      // penuh / konflik — lewati
    }
  }
  for (const p of plan.toPatch) {
    try {
      await apiFetch(`/me/tracker/${encodeURIComponent(p.id)}`, {
        method: "PATCH",
        token,
        body: { status: p.status },
      });
      report.trackerPatched += 1;
    } catch {
      // entri hilang — lewati
    }
  }

  try {
    const finalList = await apiFetch<TrackerEntry[]>("/me/tracker", { token });
    writeLocalTrackers(finalList, ns);
  } catch {
    // daftar final gagal — biarkan lokal apa adanya
  }

  if (!migrated) markMigrated(ns);

  return report;
}
