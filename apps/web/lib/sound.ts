// Mesin suara — WebAudio murni, tanpa file aset.
// - Semua bunyi disintesis (oscillator + envelope).
// - Audio hanya dimulai setelah interaksi pertama pengguna (patuh autoplay policy).
// - Preferensi (mute/volume) tersimpan di localStorage.
// - BGM berhenti saat tab tidak aktif; lanjut otomatis saat kembali.
// - Volume default rendah-sedang.

import { buildTrack, freq } from "./music";

export type TrackId = "map" | "battle" | "boss";
export type SfxName = "select" | "hit" | "crit" | "hurt" | "counter" | "skill" | "blip" | "unlock" | "gate";
export type JingleName = "victory" | "defeat" | "levelup";

interface Prefs {
  muted: boolean;
  volume: number; // 0..1
  music: boolean; // BGM on/off
  sfx: boolean; // efek suara on/off
}

const PREFS_KEY = "vidya_sound_prefs_v1";
const DEFAULT_PREFS: Prefs = { muted: false, volume: 0.5, music: true, sfx: true };

interface NoteDef {
  f: number;
  dur: number;
  type: OscillatorType;
  gain: number;
  fEnd?: number;
}

const SFX: Record<SfxName, NoteDef> = {
  select: { f: 880, dur: 0.07, type: "square", gain: 0.18 },
  hit: { f: 320, fEnd: 70, dur: 0.22, type: "sawtooth", gain: 0.3 },
  // kritikal: kilat naik terang (kombo tinggi)
  crit: { f: 520, fEnd: 1600, dur: 0.28, type: "square", gain: 0.22 },
  hurt: { f: 220, fEnd: 90, dur: 0.28, type: "triangle", gain: 0.3 },
  // serangan balik: deru rendah mengancam
  counter: { f: 165, fEnd: 62, dur: 0.32, type: "sawtooth", gain: 0.3 },
  skill: { f: 300, fEnd: 900, dur: 0.3, type: "sine", gain: 0.2 },
  blip: { f: 1200, dur: 0.04, type: "square", gain: 0.12 },
  unlock: { f: 660, fEnd: 990, dur: 0.25, type: "triangle", gain: 0.25 },
  // bunyi gerbang perjalanan: deru naik pendek
  gate: { f: 170, fEnd: 520, dur: 0.38, type: "triangle", gain: 0.2 },
};

const JINGLE: Record<JingleName, { delay: number; f: number; dur: number; type: OscillatorType; gain: number }[]> = {
  // fanfare pendek naik + akor penutup
  victory: [
    { delay: 0, f: freq(67), dur: 0.4, type: "square", gain: 0.2 },
    { delay: 0.22, f: freq(72), dur: 0.4, type: "square", gain: 0.2 },
    { delay: 0.44, f: freq(76), dur: 0.4, type: "square", gain: 0.2 },
    { delay: 0.66, f: freq(79), dur: 0.9, type: "square", gain: 0.2 },
    { delay: 0.66, f: freq(72), dur: 0.9, type: "square", gain: 0.16 },
    { delay: 0.66, f: freq(67), dur: 0.9, type: "square", gain: 0.14 },
  ],
  // sting turun
  defeat: [
    { delay: 0, f: freq(64), dur: 0.5, type: "sawtooth", gain: 0.2 },
    { delay: 0.3, f: freq(60), dur: 0.5, type: "sawtooth", gain: 0.2 },
    { delay: 0.6, f: freq(57), dur: 0.5, type: "sawtooth", gain: 0.18 },
    { delay: 0.9, f: freq(53), dur: 0.9, type: "sawtooth", gain: 0.16 },
  ],
  // arpeggio ceria naik
  levelup: [
    { delay: 0, f: freq(60), dur: 0.35, type: "triangle", gain: 0.2 },
    { delay: 0.09, f: freq(64), dur: 0.35, type: "triangle", gain: 0.2 },
    { delay: 0.18, f: freq(67), dur: 0.35, type: "triangle", gain: 0.2 },
    { delay: 0.27, f: freq(72), dur: 0.35, type: "triangle", gain: 0.2 },
    { delay: 0.36, f: freq(76), dur: 0.35, type: "triangle", gain: 0.2 },
    { delay: 0.45, f: freq(79), dur: 0.7, type: "triangle", gain: 0.2 },
  ],
};

function loadPrefs(): Prefs {
  if (typeof window === "undefined") return { ...DEFAULT_PREFS };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private prefs: Prefs = loadPrefs();
  private desired: TrackId | null = null;
  private timer: number | null = null;
  private initialized = false;

  init(): void {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;

    const go = () => {
      this.unlock();
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
      window.removeEventListener("touchstart", go);
    };
    window.addEventListener("pointerdown", go);
    window.addEventListener("keydown", go);
    window.addEventListener("touchstart", go);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (this.ctx && this.ctx.state === "running") void this.ctx.suspend();
      } else if (!document.hidden) {
        this.unlock();
      }
    });
  }

  private unlock(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();
    if (this.desired) this.startLoop();
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) return this.ctx;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
      this.applyMaster();
      return ctx;
    } catch {
      return null;
    }
  }

  private applyMaster(): void {
    if (!this.master || !this.ctx) return;
    this.master.gain.setTargetAtTime(
      this.prefs.muted ? 0 : this.prefs.volume,
      this.ctx.currentTime,
      0.02,
    );
  }

  /** Pilih BGM konteks. StopMusic() untuk berhenti. */
  requestMusic(track: TrackId): void {
    this.desired = track;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (ctx.state === "running") this.startLoop();
  }

  stopMusic(): void {
    this.desired = null;
    this.killLoop();
  }

  private killLoop(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.musicBus && this.ctx) {
      try {
        this.musicBus.disconnect();
      } catch {
        /* abaikan */
      }
    }
    this.musicBus = null;
  }

  private startLoop(): void {
    const ctx = this.ctx;
    if (!ctx || !this.desired || ctx.state !== "running") return;
    this.killLoop();

    const bus = this.musicBus = ctx.createGain();
    bus.gain.value = this.musicOn() ? 1 : 0;
    bus.connect(this.master!);

    const score = buildTrack(this.desired);
    const t0 = ctx.currentTime + 0.06;
    for (const e of score.events) {
      this.playNote(bus, t0 + e.t, freq(e.midi), e.dur, e.type, e.gain);
    }
    const periodMs = score.period * 1000;
    this.timer = window.setTimeout(() => {
      this.timer = null;
      this.startLoop();
    }, Math.max(20, periodMs - 80));
  }

  private playNote(
    dest: AudioNode,
    t: number,
    f: number,
    dur: number,
    type: OscillatorType,
    gain: number,
    fEnd?: number,
  ): void {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(1, f), t);
    if (fEnd) o.frequency.exponentialRampToValueAtTime(Math.max(1, fEnd), t + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  sfx(name: SfxName): void {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== "running") return;
    if (!this.sfxOn()) return;
    if (!this.sfxBus) {
      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = 1;
      this.sfxBus.connect(this.master!);
    }
    const d = SFX[name];
    this.playNote(this.sfxBus, ctx.currentTime + 0.01, d.f, d.dur, d.type, d.gain, d.fEnd);
  }

  jingle(name: JingleName): void {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== "running") return;
    if (!this.sfxOn()) return;
    if (!this.sfxBus) {
      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = 1;
      this.sfxBus.connect(this.master!);
    }
    for (const n of JINGLE[name]) {
      this.playNote(this.sfxBus, ctx.currentTime + 0.02 + n.delay, n.f, n.dur, n.type, n.gain);
    }
  }

  setMuted(muted: boolean): void {
    this.prefs.muted = muted;
    this.persist();
    this.applyMaster();
  }

  setVolume(volume: number): void {
    this.prefs.volume = Math.min(1, Math.max(0, volume));
    this.persist();
    this.applyMaster();
  }

  /** BGM on/off (preferensi terpisah — sumber kebenaran sama dgn mute/volume). */
  setMusic(on: boolean): void {
    this.prefs.music = Boolean(on);
    this.persist();
    this.applyMusicBus();
  }

  /** Efek suara on/off. */
  setSfx(on: boolean): void {
    this.prefs.sfx = Boolean(on);
    this.persist();
  }

  isMuted(): boolean {
    return this.prefs.muted;
  }

  getVolume(): number {
    return this.prefs.volume;
  }

  musicEnabled(): boolean {
    return this.prefs.music;
  }

  sfxEnabled(): boolean {
    return this.prefs.sfx;
  }

  /** Musik efektif = tidak bisu global DAN BGM aktif. */
  private musicOn(): boolean {
    return !this.prefs.muted && this.prefs.music;
  }

  private sfxOn(): boolean {
    return !this.prefs.muted && this.prefs.sfx;
  }

  private applyMusicBus(): void {
    if (!this.musicBus) return;
    this.musicBus.gain.value = this.musicOn() ? 1 : 0;
  }

  private persist(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(this.prefs));
    } catch {
      /* abaikan */
    }
  }
}

export const sound = new SoundEngine();
