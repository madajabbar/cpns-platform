import manifestData from "../../../shared/tracks.json";

// Registry track bersama — baca langsung dari shared/tracks.json (satu sumber).
// Objek metadata ini dipakai oleh Hub Dunia (/dunia) dan ringkasan track di landing.

export type TrackStatus = "live" | "segera";

export interface TrackMeta {
  slug: string;
  nama: string;
  tagline: string;
  deskripsi: string;
  status: TrackStatus;
  chips: string[];
}

// JSON import melebarkan 'status' jadi string; taatkan ke union.
const manifest = manifestData as unknown as {
  default: string;
  tracks: TrackMeta[];
};

export const DEFAULT_TRACK: string = manifest.default;

/** Slug track terdaftar (kontrak lama — daftar slug). */
export const TRACKS: string[] = manifest.tracks.map((t) => t.slug);

/** Metadata lengkap semua track, urut dari registri. */
export const TRACK_META: TrackMeta[] = manifest.tracks;

export function getTrack(slug: string): TrackMeta | undefined {
  return TRACK_META.find((t) => t.slug === slug);
}

export function isLive(t: TrackMeta): boolean {
  return t.status === "live";
}
