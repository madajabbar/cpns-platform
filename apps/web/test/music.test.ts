import assert from "node:assert";
import { buildMap, buildBattle, buildBoss, freq } from "../lib/music";

const tracks: [string, () => { period: number; events: { t: number; midi: number; dur: number; gain: number }[] }][] = [
  ["map", buildMap],
  ["battle", buildBattle],
  ["boss", buildBoss],
];

for (const [name, build] of tracks) {
  const { period, events } = build();
  assert.ok(period > 0, `${name}: period positif`);
  assert.ok(events.length > 0, `${name}: ada event`);
  for (const e of events) {
    assert.ok(e.t >= 0 && e.t < period, `${name}: t dalam rentang loop (${e.t}/${period})`);
    const f = freq(e.midi);
    assert.ok(f > 20 && f < 5000, `${name}: frekuensi wajar (${f})`);
    assert.ok(e.dur > 0, `${name}: durasi positif`);
    assert.ok(e.gain >= 0 && e.gain <= 1, `${name}: gain 0..1`);
  }
  // harus ada bunyi di ketukan awal (bukan loop diam)
  assert.ok(events.some((e) => e.t === 0), `${name}: ada event awal`);
}

// ketiga konteks harus berbeda (setidaknya period beda bl tema beda)
const periods = tracks.map(([, b]) => b().period);
assert.ok(new Set(periods).size >= 2, "perbedaan tempo antar konteks");

console.log("music.test: ALL PASS");
