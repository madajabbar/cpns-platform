import manifest from "../../../shared/tracks.json";

// Satu sumber track utk web — baca langsung dari registry bersama (shared/tracks.json).
export const DEFAULT_TRACK: string = manifest.default;
export const TRACKS: string[] = manifest.tracks;
