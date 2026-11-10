import assert from "node:assert/strict";
import { DEFAULT_TRACK, TRACK_META, TRACKS, isLive } from "../lib/tracks";

const STATUSES = ["live", "segera"];
const REQUIRED = ["slug", "nama", "tagline", "deskripsi", "status", "chips"];

for (const t of TRACK_META) {
  for (const k of REQUIRED) {
    assert.ok(k in t, `track '${t.slug}' missing field '${k}'`);
  }
  assert.ok(typeof t.slug === "string" && t.slug.length > 0, "slug kosong");
  assert.ok(STATUSES.includes(t.status), `track '${t.slug}' status invalid: ${t.status}`);
  assert.ok(Array.isArray(t.chips), `track '${t.slug}' chips bukan array`);
  assert.ok(typeof t.nama === "string" && t.nama.length > 0, `track '${t.slug}' nama kosong`);
  assert.ok(typeof t.tagline === "string" && t.tagline.length > 0, `track '${t.slug}' tagline kosong`);
}

// Slug unik
assert.equal(new Set(TRACKS).size, TRACKS.length, "slug track duplikat");
// TRACKS (slug) selaras dengan metadata
assert.deepEqual(TRACKS, TRACK_META.map((t) => t.slug), "TRACKS tidak selaras dengan metadata");
// default terdaftar
assert.ok(TRACKS.includes(DEFAULT_TRACK), `default '${DEFAULT_TRACK}' tidak terdaftar`);
// minimal satu track live
assert.ok(TRACK_META.some(isLive), "tidak ada track live");

console.log(`tracks registry OK (${TRACKS.length}): ${TRACKS.join(", ")}`);
