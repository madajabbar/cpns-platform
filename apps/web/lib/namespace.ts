import { getSession } from "./auth";

// Ruang lingkup data lokal. 'guest' = pemain belum login (legacy keys);
// selain itu = userId dari sesi auth. Akun tidak pernah membaca ruang
// akun lain; tamu tidak pernah membaca ruang akun.
export const GUEST_NS = "guest";

const MIGRATED_PREFIX = "misinip_migrated_v1:";

/** Namespace aktif dari sesi auth; tanpa sesi → tamu. */
export function currentNs(): string {
  if (typeof window === "undefined") return GUEST_NS;
  const s = getSession();
  return s?.user?.id ? String(s.user.id) : GUEST_NS;
}

/** Sudah-termigrasi (guest → akun) untuk userId ini di perangkat ini? */
export function isMigrated(userId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(MIGRATED_PREFIX + userId) === "1";
  } catch {
    return false;
  }
}

export function markMigrated(userId: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MIGRATED_PREFIX + userId, "1");
  } catch {
    /* abaikan */
  }
}
