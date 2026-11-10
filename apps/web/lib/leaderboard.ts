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
const q = (track: string, extra = "") =>
  `?track=${encodeURIComponent(track)}${extra}`;

export async function lbList(track: string = DEFAULT_TRACK, limit = 50): Promise<LBRow[]> {
  return apiFetch<LBRow[]>(`/leaderboard${q(track, `&limit=${limit}`)}`);
}

export async function lbMine(
  token: string,
  track: string = DEFAULT_TRACK,
): Promise<{ visible: boolean } | null> {
  return apiFetch<{ visible: boolean } | null>(`/me/leaderboard${q(track)}`, {
    token,
  });
}

export async function lbSetVisible(
  token: string,
  visible: boolean,
  track: string = DEFAULT_TRACK,
): Promise<void> {
  await apiFetch(`/me/leaderboard${q(track)}`, {
    method: "PATCH",
    token,
    body: { visible },
  });
}
