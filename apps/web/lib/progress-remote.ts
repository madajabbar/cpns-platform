import { apiFetch } from "./api";
import { DEFAULT_TRACK } from "./tracks";
import type { PlayerProgress } from "./progress";

// URL progres server utk sebuah track — lib menyebut track eksplisit.
export const progressUrl = (track: string) =>
  `/me/progress?track=${encodeURIComponent(track)}`;

export async function putProgressRemote(
  token: string,
  p: PlayerProgress,
  track: string = DEFAULT_TRACK,
): Promise<void> {
  await apiFetch(progressUrl(track), { method: "PUT", token, body: p });
}
