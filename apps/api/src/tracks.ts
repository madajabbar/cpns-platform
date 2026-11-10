import { BadRequestException } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";

export interface TrackManifest {
  default: string;
  tracks: { slug: string; status: "live" | "segera" }[];
}

/** Cari shared/tracks.json dengan menaiki direktori dari __dirname. */
function findManifestPath(): string {
  let dir = __dirname;
  for (;;) {
    const candidate = path.join(dir, "shared", "tracks.json");
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error("shared/tracks.json tidak ditemukan");
}

const manifest = JSON.parse(
  fs.readFileSync(findManifestPath(), "utf8"),
) as TrackManifest;

/** Slug track default (kini 'cpns') — satu tempat: shared/tracks.json. */
export const DEFAULT_TRACK = manifest.default;
/** Daftar slug track terdaftar — hanya ini yang valid. */
export const TRACKS: readonly string[] = manifest.tracks.map((t) => t.slug);

/**
 * Normalisasi parameter track opsional. Tanpa menyebut track -> DEFAULT_TRACK.
 * Slug di luar daftar terdaftar -> 400 (validasi tegas di lapisan bersama).
 */
export function resolveTrack(track?: string): string {
  if (track === undefined || track === null || track === "") {
    return DEFAULT_TRACK;
  }
  if (!TRACKS.includes(track)) {
    throw new BadRequestException(`track tidak dikenal: ${track}`);
  }
  return track;
}
