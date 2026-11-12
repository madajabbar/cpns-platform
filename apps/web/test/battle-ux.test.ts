import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Pemeriksaan statis: token kelas/animasi kunci dari paket animasi battle UX v2
// harus terdefinisi di sumber BattleRoom (render check tanpa jsdom — komponen
// di-uji sebagai string sumber; kelas hidup di <style> inline).

const src = readFileSync(resolve(process.cwd(), "components/BattleRoom.tsx"), "utf8");

const REQUIRED_CLASSES = [
  "mission-ribbon", // pita misi merah persisten
  "timer-chip", // chip timer
  "party-hud", // HUD party
  "party-medal", // medali potret
  "party-focusbar", // bar Fokus
  "hud-combo", // meter KOMBO
  "skill-btn", // tombol skill bundar
  "hero-standee", // karakter menonjol
  "opt-ribbon", // menu jawaban diagonal
  "q-label", // label SOAL x DARI y
  "boss-core", // inti cahaya bos
  "projectile", // proyektil
  "slash", // tebasan kritikal
  "scene-shake", // getar layar
  "particles", // partikel melayang
  "bg-shift", // pergeseran cahaya fase
];

const REQUIRED_KEYFRAMES = [
  "breatheBig", // bos bernapas
  "corePulse", // denyut inti
  "heroIn", // animasi masuk karakter
  "heroLunge", // maju menusuk
  "heroStagger", // terhuyung mundur
  "screenShake", // getar layar kritikal
  "projFly", // proyektil terbang
  "slashSwing", // tebasan
  "phaseGlow", // cahaya fase
  "ribbonFire", // opsi menembak
  "chosenGlow", // opsi terpilih menyala
  "ptFloat", // partikel
];

for (const cls of REQUIRED_CLASSES) {
  assert.ok(src.includes(`.${cls}`), `kelas .${cls} harus terdefinisi`);
}
for (const kf of REQUIRED_KEYFRAMES) {
  assert.ok(src.includes(`@keyframes ${kf}`), `@keyframes ${kf} harus terdefinisi`);
}

// Larangan: tidak boleh ada bar "Mana" (warisan QA) & mode polos tetap tanpa animasi.
assert.ok(!/\bMana\b/.test(src), "tidak boleh ada bar Mana");
assert.ok(src.includes('className="exam"'), "mode polos (.exam) tetap ada");
assert.ok(src.includes("prefers-reduced-motion"), "hormati prefers-reduced-motion");

console.log("battle-ux.test: ALL PASS");
