import { getToken } from "./auth";
import { GUEST_NS, currentNs } from "./namespace";
import { putProgressRemote } from "./progress-remote";
import type { PlayerProgress } from "./progress";

/**
 * Dorongan progres ke server setelah simpan lokal yang bermakna (hanya saat
 * login). Debounce/coalesce per track: banyak simpan beruntun → SATU PUT
 * berisi blob terbaru. Kegagalan ditunda diam-diam ke pemicu berikutnya;
 * semantik last-write-wins (updatedAt) tidak berubah.
 */
export let PUSH_DEBOUNCE_MS = 2000;

/** Override jendela debounce (dipakai uji agar tak menunggu 2 detik). */
export function setPushDebounceMs(ms: number): void {
  PUSH_DEBOUNCE_MS = ms;
}

interface Pending {
  ns: string;
  p: PlayerProgress;
}

const pending = new Map<string, Pending>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function scheduleProgressSync(track: string, p: PlayerProgress): void {
  bindUnloadFlush();
  const prev = timers.get(track);
  if (prev !== undefined) clearTimeout(prev);
  pending.set(track, { ns: currentNs(), p });
  timers.set(
    track,
    setTimeout(() => {
      timers.delete(track);
      void flushTrack(track);
    }, PUSH_DEBOUNCE_MS),
  );
}

/** Flush semua track yang masih menunggu — dipanggil saat akan kehilangan
 *  halaman (pagehide / tab disembunyikan) agar simpan terakhir tidak hilang
 *  hanya karena jendela debounce belum habis. */
export function flushPendingNow(): void {
  for (const track of Array.from(pending.keys())) void flushTrack(track);
}

let listenersBound = false;
function bindUnloadFlush(): void {
  if (listenersBound || typeof window === "undefined") return;
  const w = window as unknown as { addEventListener?: (t: string, f: () => void) => void };
  if (typeof w.addEventListener !== "function") return;
  listenersBound = true;
  w.addEventListener("pagehide", flushPendingNow);
  w.addEventListener("visibilitychange", () => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      flushPendingNow();
    }
  });
}

async function flushTrack(track: string): Promise<void> {
  const queued = pending.get(track);
  if (!queued) return;
  const token = getToken();
  // PUT hanya untuk namespace akun aktif pada saat pemicu. Bila sesi berubah
  // (logout / login akun lain) atau tamu → batal; data tak bocor lintas akun.
  if (!token || queued.ns === GUEST_NS || currentNs() !== queued.ns) return;
  pending.delete(track);
  try {
    await putProgressRemote(token, queued.p, track);
  } catch {
    // gagal → tunda senyap; simpan berikutnya menjadwalkan lagi (LWW tetap)
  }
}
