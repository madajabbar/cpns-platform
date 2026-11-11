import type { PlayerProgress } from "./progress";

const AUTH_KEY = "misinip_auth_v1";

export interface AuthUser {
  id: string;
  email: string;
  nama: string | null;
  jenjang: string | null;
  prodiId: string | null;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.token || !parsed.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return getSession()?.token ?? null;
}

export function isAuthenticated(): boolean {
  return getToken() !== null;
}

export function setSession(session: AuthSession): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_KEY);
}

/** Ganti nama tampilan di sesi lokal tanpa menimpa token (dipakai halaman profil). */
export function updateSessionNama(nama: string | null): void {
  const s = getSession();
  if (!s) return;
  setSession({ ...s, user: { ...s.user, nama } });
}

/** Progres lokal dianggap "ada" bila ada jejak bermain. */
export function hasLocalProgress(p: PlayerProgress): boolean {
  return (
    Boolean(p.updatedAt) ||
    p.xp > 0 ||
    p.streak > 0 ||
    p.wrongIds.length > 0 ||
    Boolean(p.lastBoss)
  );
}
