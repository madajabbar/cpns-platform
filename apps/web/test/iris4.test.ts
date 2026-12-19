import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Irisan 4 Peta Nusantara: Battle 3D Three.js (IOFI-20261219-05).
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const room = read("components/BattleRoom.tsx");
const b3d = read("components/Battle3D.tsx");
const start = read("components/BattleStart.tsx");
const pkg = JSON.parse(read("package.json"));

// Kepala + copy persis spec.
for (const t of [
  "Battle 3D Turn-Based · 1 Soal = 1 Giliran",
  "Pintu Battle: Penjaga Gerbang SKD",
  "Arena 3D sungguhan — jawab soal untuk menyerang.",
  "VARIASI ARENA · PETA NUSANTARA",
  "Gerbang Candi",
  "Pelabuhan Rempah",
  "Pegunungan Teal",
  "Arena Gerbang Candi, di kaki Pegunungan Logika.",
  "seranganmu: jawaban yang benar",
  "Kombo ×0 — jawab benar untuk mulai menyerang!",
  "Seret arena untuk mengintip sudut lain",
  "BOS TUMBANG! Gerbang SKD terbuka — +120 XP untukmu.",
  "Arena 3D tidak termuat di perangkat ini — battle tetap bisa dimainkan lewat soal di bawah.",
  "Arena battle 3D: petualang melawan Penjaga Gerbang SKD. Seret untuk mengintip sudut arena.",
])
  assert.ok(room.includes(t) || b3d.includes(t), `I-4.1 copy spec hilang: ${t}`);

// Three.js lokal dari dependency, bukan CDN.
assert.ok(pkg.dependencies.three, "I-4.2 three harus dependency lokal");
assert.ok(b3d.includes('from "three"'), "I-4.2 import three lokal");
assert.ok(!/https?:\/\/cdn|unpkg|jsdelivr/.test(b3d), "I-4.2 tanpa CDN three");

// Panggung + HUD spec.
for (const t of ["height: 440px", "height: 380px", "width: 54px", "height: 15px",
  "Kamu · Lv.", "HP Bos", "Penjaga Gerbang SKD", "transition: width .5s"])
  assert.ok(b3d.includes(t) || room.includes(t), `I-4.3 panggung/HUD hilang: ${t}`);

// Render spec: pixelRatio cap, shadow 1024, fog, kamera, orbit, reduced-motion, fallback.
for (const t of ["Math.min(window.devicePixelRatio || 1, 1.8)", "shadow.mapSize.set(1024, 1024)",
  "new THREE.Fog", "PerspectiveCamera(46", "pointerdown", "dblclick",
  "prefers-reduced-motion", "touch-action:pan-y", "document.hidden", "ResizeObserver"])
  assert.ok(b3d.includes(t), `I-4.4 render/orbit hilang: ${t}`);

// Animasi turn: benar dash+burst, salah batu, win roboh+stempel.
for (const t of ['kind: enemyHp - dmg <= 0 ? "win" : "correct"', 'kind: "wrong"',
  "burst(new THREE.Vector3(1.7, 1.9, 0.3), 48", "rock.visible = true",
  "boss.group.rotation.z = wk * 1.25", "b3d-stamp", "1950"])
  assert.ok(room.includes(t) || b3d.includes(t), `I-4.5 animasi turn hilang: ${t}`);

// ANTI-BOCOR MUTLAK: komponen 3D tidak menerima kunci/skor opsi/pembahasan.
for (const t of ["kunci_jawaban", "pembahasan", "skor", "correctAnswer"])
  assert.ok(!b3d.includes(t), `I-4.6 Battle3D tidak boleh memuat ${t}`);
// Kunci/pembahasan hanya dari respons /battle/check setelah menjawab.
assert.ok(room.includes('apiFetch<CheckAnswer>("/battle/check"'), "I-4.6 penilaian via /battle/check");
assert.ok(room.includes("kunci_jawaban: res.kunci_jawaban"), "I-4.6 kunci hanya dari respons check");
assert.ok(room.includes("pembahasan: res.pembahasan"), "I-4.6 pembahasan hanya dari respons check");
// Payload serve tetap dari server, tanpa bundel soal lokal.
assert.ok(start.includes("/battle/questions?"), "I-4.6 soal dari API serve server");
// Tidak ada pratinjau damage per opsi di render jawaban.
const optRender = room.slice(room.lastIndexOf("current.opsi.map"), room.indexOf("q-remaining"));
assert.ok(!/dmg|damage|skor|kunci_jawaban|pembahasan|benar/i.test(optRender.replaceAll('o.kunci','o.huruf').replaceAll('chosenKey','chosen').replaceAll('fireKey','fire')),
  "I-4.6 opsi jawaban tidak boleh menampilkan damage/skor/kunci");
// Petunjuk tidak memakai kunci/skor (acak).
assert.ok(room.includes("Tidak memakai skor/kunci opsi"), "I-4.6 petunjuk acak tanpa kunci");

// Gratis semuanya di battle 3D.
assert.ok(!/premium|harga|iklan/i.test(b3d), "I-4.7 tanpa Premium/harga/iklan di Battle3D");

console.log("iris4.test: ALL PASS");
