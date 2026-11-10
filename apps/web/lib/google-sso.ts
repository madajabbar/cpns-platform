import { API_BASE } from "./api";

// Hanya dirender bila NEXT_PUBLIC_GOOGLE_SSO_ENABLED=true (inlined saat build).
export const GOOGLE_SSO_ENABLED =
  process.env.NEXT_PUBLIC_GOOGLE_SSO_ENABLED === "true";

export function googleAuthUrl(): string {
  return `${API_BASE}/auth/google`;
}
