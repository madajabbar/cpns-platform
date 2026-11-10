// Pembangun pola musik prosedural murni (tanpa dependensi AudioContext).
// Data di sini murni matematika/durasi — dapat diuji unit tanpa browser.
// Engine WebAudio (lib/sound.ts) memakai keluaran fungsi ini untuk scheduling.

export type OscType = OscillatorType;

export interface MusicEvent {
  /** detik relatif sejak awal loop */
  t: number;
  midi: number;
  /** durasi bunyi dalam detik */
  dur: number;
  type: OscType;
  gain: number;
}

export interface MusicScore {
  /** panjang satu loop dalam detik */
  period: number;
  events: MusicEvent[];
}

/** frekuensi Hz dari nomor MIDI */
export const freq = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);

const QUARTER = (bpm: number): number => 60 / bpm;

/**
 * Loop peta/landing — petualangan tenang.
 * BPM 72, arpeggio segitiga naik-turun + pad + bass lembut.
 */
export function buildMap(bpm = 72): MusicScore {
  const q = QUARTER(bpm);
  const chords = [
    [48, 52, 55], // C
    [55, 59, 62], // G
    [57, 60, 64], // Am
    [53, 57, 60], // F
  ];
  const bass = [36, 43, 45, 41];
  const events: MusicEvent[] = [];

  for (let b = 0; b < 4; b++) {
    const t0 = b * 4 * q;
    const ch = chords[b];

    // pad panjang (akor utuh)
    for (const n of ch) {
      events.push({ t: t0, midi: n, dur: 4 * q, type: "triangle", gain: 0.05 });
    }

    // bass pada ketukan 1 & 3
    events.push({ t: t0, midi: bass[b], dur: q * 1.6, type: "sine", gain: 0.42 });
    events.push({ t: t0 + 2 * q, midi: bass[b], dur: q * 1.6, type: "sine", gain: 0.34 });

    // arpeggio 8-an naik-turun
    for (let i = 0; i < 8; i++) {
      const idx = i % 3;
      const n = i % 2 === 0 ? ch[idx] : ch[2 - idx];
      events.push({
        t: t0 + i * (q / 2),
        midi: n + 12,
        dur: (q / 2) * 0.85,
        type: "triangle",
        gain: 0.15,
      });
    }
  }

  return { period: 16 * q, events };
}

/**
 * Loop battle drill — enerjik.
 * BPM 138, bass 8-an kotak + stab akor + melodi lead pentatonik minor.
 */
export function buildBattle(bpm = 138): MusicScore {
  const q = QUARTER(bpm);
  const chords = [
    [57, 60, 64], // Am
    [53, 57, 60], // F
    [48, 52, 55], // C
    [55, 59, 62], // G
  ];
  const bass = [45, 41, 36, 43];
  const motif = [69, 67, 72, 69, 74, 72, 67, 64]; // lead A minor pentatonik
  const events: MusicEvent[] = [];

  for (let b = 0; b < 4; b++) {
    const t0 = b * 4 * q;
    const ch = chords[b];

    // stab akor pada ketukan 1 & 3
    for (const beat of [0, 2]) {
      for (const n of ch) {
        events.push({ t: t0 + beat * q, midi: n, dur: q * 0.35, type: "sawtooth", gain: 0.1 });
      }
    }

    for (let i = 0; i < 8; i++) {
      // bass 8-an mendorong
      events.push({ t: t0 + i * (q / 2), midi: bass[b], dur: (q / 2) * 0.75, type: "square", gain: 0.26 });
      // lead staccato
      events.push({ t: t0 + i * (q / 2), midi: motif[i] + 12, dur: (q / 2) * 0.7, type: "square", gain: 0.15 });
    }
  }

  return { period: 16 * q, events };
}

/**
 * Loop bos — tegang, lebih lambat, irama sinkopasi berat.
 * BPM 118, open-fifth saw + detak rendah + stab disonanan + pluck tinggi.
 */
export function buildBoss(bpm = 118): MusicScore {
  const q = QUARTER(bpm);
  const roots = [45, 41, 43, 40]; // A2 F2 G2 E2 (minor modal)
  const fifths = [52, 48, 50, 47]; // E3 C3 D3 B2
  const events: MusicEvent[] = [];

  for (let b = 0; b < 4; b++) {
    const t0 = b * 4 * q;
    const r = roots[b];
    const f = fifths[b];

    // pad menyeramkan (open fifth)
    events.push({ t: t0, midi: r, dur: 4 * q, type: "sawtooth", gain: 0.05 });
    events.push({ t: t0, midi: f, dur: 4 * q, type: "sawtooth", gain: 0.04 });

    // detak jantung: dua thump per birama
    events.push({ t: t0, midi: r, dur: q * 0.4, type: "triangle", gain: 0.38 });
    events.push({ t: t0 + 1.5 * q, midi: r, dur: q * 0.4, type: "triangle", gain: 0.32 });

    // stab disonanan pada offbeat (minor2nd tabrakan)
    events.push({ t: t0 + 1.5 * q, midi: r + 1, dur: q * 0.35, type: "square", gain: 0.14 });
    events.push({ t: t0 + 3.5 * q, midi: r + 1, dur: q * 0.35, type: "square", gain: 0.12 });

    // pluck tinggi seram
    events.push({ t: t0 + 2 * q, midi: f + 24, dur: q * 1.2, type: "triangle", gain: 0.1 });
  }

  return { period: 16 * q, events };
}

export function buildTrack(id: "map" | "battle" | "boss"): MusicScore {
  if (id === "map") return buildMap();
  if (id === "battle") return buildBattle();
  return buildBoss();
}
