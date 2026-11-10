"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "./api";
import { getSession } from "./auth";

export type EntitlementLevel = "none" | "rewarded_ad" | "premium";

export interface EntitlementState {
  level: EntitlementLevel;
  loaded: boolean;
  premiumUntil: string | null;
  temporaryUntil: string | null;
}

let cache: EntitlementState | null = null;

const GUEST: EntitlementState = {
  level: "none",
  loaded: true,
  premiumUntil: null,
  temporaryUntil: null,
};

export async function loadEntitlements(
  force = false,
): Promise<EntitlementState> {
  if (!force && cache) return cache;
  const session = getSession();
  if (!session) {
    cache = GUEST;
    return cache;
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
    cache = {
      level,
      loaded: true,
      premiumUntil: res.premium.until ? String(res.premium.until) : null,
      temporaryUntil: res.temporary.until ? String(res.temporary.until) : null,
    };
  } catch {
    cache = { ...GUEST };
  }
  return cache;
}

export function useEntitlement() {
  const [state, setState] = useState<EntitlementState>(
    () => cache ?? { ...GUEST },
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
