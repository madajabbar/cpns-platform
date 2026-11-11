import assert from "node:assert";
import { shouldShowInterstitial } from "../lib/ads";

// Matriks perilaku interstitial pra-pencarian /formasi.
// - flag OFF               => cari langsung tampil (tanpa interstitial)
// - flag ON + gratis       => interstitial tampil
// - flag ON + premium      => tanpa interstitial (janji bebas iklan)
const cases: { name: string; enabled: boolean; premium: boolean; want: boolean }[] = [
  { name: "OFF + gratis  => langsung cari", enabled: false, premium: false, want: false },
  { name: "OFF + premium => langsung cari", enabled: false, premium: true, want: false },
  { name: "ON  + gratis  => interstitial", enabled: true, premium: false, want: true },
  { name: "ON  + premium => tanpa interstitial", enabled: true, premium: true, want: false },
];

for (const c of cases) {
  assert.strictEqual(
    shouldShowInterstitial({ enabled: c.enabled, premium: c.premium }),
    c.want,
    c.name,
  );
}
console.log("OK: 4 kasus matriks interstitial lolos");
