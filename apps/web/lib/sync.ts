import { ApiError, apiFetch } from "./api";
import { hasLocalProgress, getToken } from "./auth";
import {
  loadProgress,
  saveProgress,
  type PlayerProgress,
} from "./progress";
import { DEFAULT_TRACK, TRACK_META, isLive } from "./tracks";
import {
  TRACKER_KEY,
  type TrackerEntry,
} from "./tracker";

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

function readLocalTrackers(): TrackerEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    return raw ? (JSON.parse(raw) as TrackerEntry[]) : [];
  } catch {
    return [];
  }
}

function writeLocalTrackers(entries: TrackerEntry[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TRACKER_KEY, JSON.stringify(entries));
}

/**
 * Jalankan sinkronisasi setelah login:
 *  - progres: migrasi sekali (server kosong & lokal ada → unggah);
 *    selanjutnya last-write-wins per updatedAt.
 *  - tracker: unggah entri lokal yang hilang (maks 3 server),
 *    patch status yang lebih baru, lalu tarik daftar final server ke lokal.
 * Mode tamu: tidak dipanggil; data lokal tidak pernah dihapus saat logout.
 */
export async function syncAfterLogin(): Promise<SyncReport> {
  const token = getToken();
  const report: SyncReport = {
    progressSource: "none",
    trackerCreated: 0,
    trackerPatched: 0,
  };
  if (!token) return report;

  // ---- PROGRESS (loop tiap track live) ----
  const liveTracks = TRACK_META.filter(isLive).map((t) => t.slug);
  for (const track of liveTracks) {
    const url = progressUrl(track);
    const local = loadProgress(track);
    let serverProgress: ServerProgress | null = null;
    let serverEmpty = false;
    try {
      serverProgress = await apiFetch<ServerProgress>(url, { token });
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) serverEmpty = true;
      else throw e;
    }

    if (serverEmpty) {
      if (hasLocalProgress(local)) {
        await putProgressRemote(token, local, track);
        report.progressSource = "local";
      }
    } else if (serverProgress) {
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
        saveProgress(winner, track);
        // lokal lebih signifikan (migrasi naik) — jangan ditimpa 'server'
        if (report.progressSource !== "local") report.progressSource = "server";
      }
    }
  }

  // ---- TRACKER ----
  const localTrackers = readLocalTrackers();
  let serverTrackers: TrackerEntry[] = [];
  try {
    serverTrackers = await apiFetch<TrackerEntry[]>("/me/tracker", { token });
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 404)) throw e;
  }

  const plan = planTrackerMerge(localTrackers, serverTrackers);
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
    writeLocalTrackers(finalList);
  } catch {
    // daftar final gagal — biarkan lokal apa adanya
  }

  return report;
}
