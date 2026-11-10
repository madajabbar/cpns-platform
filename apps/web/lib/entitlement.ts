"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "./api";
import { getSession } from "./auth";
import { GUEST_NS, currentNs } from "./namespace";

export type EntitlementLevel = "none" | "rewarded_ad" | "premium";

export interface EntitlementState {
  level: EntitlementLevel;
  loaded: boolean;
  premiumUntil: string | null;
  temporaryUntil: string | null;
}

// Cache per namespace (guest / userId) — ganti akun tidak mewarisi level
// akun sebelumnya. Dibersihkan saat logout via clearEntitlementCache().
const cacheByUser = new Map<string, EntitlementState>();

export function clearEntitlementCache(): void {
  cacheByUser.clear();
}

const GUEST: EntitlementState = {
  level: "none",
  loaded: true,
  premiumUntil: null,
  temporaryUntil: null,
};

export async function loadEntitlements(
  force = false,
): Promise<EntitlementState> {
  const ns = currentNs();
  if (!force) {
    const hit = cacheByUser.get(ns);
    if (hit) return hit;
  }
  const session = getSession();
  if (!session) {
    const g = { ...GUEST };
    cacheByUser.set(ns, g);
    return g;
  }
  try {
    const res = await apiFetch<{
      premium: { active: boolean; until: Date | null };
      temporary: { active: boolean; until: Date | null };
    }>("/me/entitlements", { token: session.token });
    const level: EntitlementLevel = res.premium.active
      ? "premium"
      : res.temporary.active
        ? "rewarded_ad"
        : "none";
    const state: EntitlementState = {
      level,
      loaded: true,
      premiumUntil: res.premium.until ? String(res.premium.until) : null,
      temporaryUntil: res.temporary.until ? String(res.temporary.until) : null,
    };
    cacheByUser.set(ns, state);
    return state;
  } catch {
    const g = { ...GUEST };
    cacheByUser.set(ns, g);
    return g;
  }
}

export function useEntitlement() {
  const [state, setState] = useState<EntitlementState>(
    () => cacheByUser.get(currentNs()) ?? { ...GUEST },
  );
  useEffect(() => {
    let alive = true;
    loadEntitlements().then((s) => {
      if (alive) setState(s);
    });
    return () => {
      alive = false;
    };
  }, []);
  const refresh = async () => {
    const s = await loadEntitlements(true);
    setState(s);
    return s;
  };
  return { ...state, refresh };
}
