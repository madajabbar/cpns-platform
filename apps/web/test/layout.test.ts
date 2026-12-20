import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Asersi geometri D-RES (sapu resolusi Zero): memverifikasi perbaikan CSS/layout
// mobile (≤430px) hadir di sumber. Render check tanpa jsdom — periksa string sumber,
// karena gaya hidup di <style> inline / className.
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const battle = read("components/BattleRoom.tsx");
const landing = read("components/LandingClient.tsx");
const leaderboard = read("components/LeaderboardPanel.tsx");
const sound = read("components/SoundControls.tsx");
const mainPage = read("app/main/page.tsx");
const profil = read("app/profil/page.tsx");
const tokens = read("app/tokens.css");
const fsSearch = read("components/FormasiSearch.tsx");
const instansi = read("app/formasi/instansi/[slug]/page.tsx");
const jurusan = read("app/formasi/jurusan/[slug]/page.tsx");
const rootLayout = read("app/layout.tsx");
const webPkg = read("package.json");

// D-RES-1: baris nama /main flex → biarkan Simpan Nama wrap di 320px.
assert.ok(leaderboard.includes('flexWrap: "wrap"'), "D-RES-1: baris nama harus flexWrap wrap");

// D-RES-2: form nama /profil flex → tombol tidak meluber di 320px.
assert.ok(profil.includes('flexWrap: "wrap"'), "D-RES-2: form nama harus flexWrap wrap");

// D-RES-3: h1 detail formasi boleh wrap (overflowWrap) agar judul panjang tak meluber.
assert.ok(instansi.includes('overflowWrap: "anywhere"'), "D-RES-3: h1 instansi harus overflowWrap");
assert.ok(jurusan.includes('overflowWrap: "anywhere"'), "D-RES-3: h1 jurusan harus overflowWrap");

// D-RES-4: label skill ≤390px — ukuran font diturunkan agar tak terpotong.
assert.ok(battle.includes("@media (max-width: 390px)"), "D-RES-4: media ≤390px harus ada");
assert.ok(battle.includes(".skill-label { font-size: 8px"), "D-RES-4: .skill-label 8px di ≤390");

// D-RES-5: tombol ikon toggle global 26→40px (target sentuh).
assert.ok(sound.includes("width: 40"), "D-RES-5: toggle volume harus 40px");

// D-RES-6: grid aksi /main ≥40px di ≤430.
assert.ok(mainPage.includes(".floor-latih"), "D-RES-6: kelas .floor-latih harus ada");
assert.ok(mainPage.includes("@media (max-width: 430px)"), "D-RES-6: media ≤430px harus ada");

// D-RES-7: CTA landing ≥40px di ≤430. Landing baru pakai .btn global
// (tokens.css) di baris .land-ctarow; .btn punya min-height 40px.
assert.ok(landing.includes(".land-ctarow"), "D-RES-7: baris CTA landing harus ada");
assert.ok(tokens.includes(".btn {"), "D-RES-7: def .btn global harus ada");
assert.ok(tokens.includes("min-height: 40px"), "D-RES-7: CTA min-height 40px");

// D-RES-8: input/tombol /profil ≥40px di ≤430.
assert.ok(profil.includes(".pf-nama-input"), "D-RES-8: .pf-nama-input harus ada");
assert.ok(profil.includes(".pf-simpan-btn"), "D-RES-8: .pf-simpan-btn harus ada");
assert.ok(profil.includes("min-height: 44px"), "D-RES-8: min-height 44px");

// D-RES-10: chip/kartu tautan formasi ≥40px di ≤430.
assert.ok(fsSearch.includes(".fs-chip"), "D-RES-10: .fs-chip harus ada");
assert.ok(fsSearch.includes(".fs-simpan"), "D-RES-10: .fs-simpan harus ada");
assert.ok(instansi.includes(".fm-chip-link"), "D-RES-10: .fm-chip-link instansi harus ada");
assert.ok(jurusan.includes(".fm-chip-link"), "D-RES-10: .fm-chip-link jurusan harus ada");

// D-RES-11: opsi jawaban + tombol ghost ≥40px di ≤430.
assert.ok(battle.includes(".opt-ribbon { padding: 10px 12px"), "D-RES-11: opsi ≥40px");
assert.ok(battle.includes(".btn.ghost { min-height: 40px"), "D-RES-11: ghost min-height 40px");

// D-RES-12: arena kecil ≤360px×≤760px dirapatkan agar HUD tak beririsan area soal.
assert.ok(battle.includes("(max-width: 360px) and (max-height: 760px)"), "D-RES-12: media arena pendek harus ada");

// GA4 (IOFI-20261220-04): tag resmi Next.js terpasang di root layout,
// ID dari env NEXT_PUBLIC_GA_ID dengan default properti Journey of Vidya.
assert.ok(
  rootLayout.includes('import { GoogleAnalytics } from "@next/third-parties/google"'),
  "GA4: import GoogleAnalytics dari @next/third-parties/google harus ada",
);
assert.ok(
  rootLayout.includes('process.env.NEXT_PUBLIC_GA_ID || "G-E2RKY6863Z"'),
  "GA4: ID harus dari NEXT_PUBLIC_GA_ID dengan default G-E2RKY6863Z",
);
assert.ok(
  rootLayout.includes("<GoogleAnalytics gaId={GA_ID} />"),
  "GA4: komponen GoogleAnalytics harus dirender dengan gaId GA_ID",
);
assert.ok(
  webPkg.includes('"@next/third-parties"'),
  "GA4: dependensi @next/third-parties harus tercatat di package.json web",
);

console.log("layout.test: ALL PASS");
