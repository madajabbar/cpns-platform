import { apiFetch } from "./api";
import { DEFAULT_TRACK } from "./tracks";

export interface LBRow {
  userId: string;
  nama: string | null;
  xp: number;
  level: number;
  bossScore: number;
}

// Semua pemanggilan leaderboard menyebut track secara eksplisit di lapisan lib.
const q = (extra = "") => `?track=${encodeURIComponent(DEFAULT_TRACK)}${extra}`;

export async function lbList(limit = 50): Promise<LBRow[]> {
  return apiFetch<LBRow[]>(`/leaderboard${q(`&limit=${limit}`)}`);
}

export async function lbMine(
  token: string,
): Promise<{ visible: boolean } | null> {
  return apiFetch<{ visible: boolean } | null>(`/me/leaderboard${q()}`, {
    token,
  });
}

export async function lbSetVisible(token: string, visible: boolean): Promise<void> {
  await apiFetch(`/me/leaderboard${q()}`, {
    method: "PATCH",
    token,
    body: { visible },
  });
}
