import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
// Irisan 5 Peta Nusantara: Profil + Koleksi Stempel (IOFI-20261219-06).
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const page = read("app/profil/page.tsx");
for (const t of ["Profil Petualang","Jejak Perjalananmu","Login hanya untuk menyimpan progres ini — landing dan pencarian formasi tetap publik untuk semua orang.","Progres per Dunia","Lanjut Battle →","Lihat Peta Perjalanan","Lihat Formasiku","Koleksi Stempel Perjalanan","Setiap bab yang selesai, streak yang terjaga, dan bos yang tumbang tercap jadi stempel tinta di paspor petualanganmu.","Lulus Wilayah TWK","Streak 7 Hari","Pemburu Formasi","Kombo ×10","Bos Gerbang SKD Tumbang","Lulus Wilayah TIU","Penjelajah TKP","Penakluk Try Out Multi-Fase","Sedikit lagi naik level! Selesaikan satu battle lagi hari ini"])
  assert.ok(page.includes(t), `I-5.1 copy spec hilang: ${t}`);
// Data asli tetap: profil, progres server, nama, leaderboard, suara, logout.
for (const t of ["fetchProfile","/me/progress?track=","saveProfileNama","lbSetVisible","sound.setMusic","clearSession","levelFromXp","xpInLevel"])
  assert.ok(page.includes(t), `I-5.2 fungsi asli hilang: ${t}`);
// Stempel jujur dari data: streak 7 hanya tercap bila streak asli >= 7.
assert.ok(page.includes("on: streak >= 7"), "I-5.3 stempel streak dari data asli");
assert.ok(page.includes("grid-template-columns: .9fr 1.1fr"), "I-5.4 grid spec");
assert.ok(page.includes("repeat(4, 1fr)") && page.includes("repeat(2, 1fr)"), "I-5.4 grid stempel 4/2 kolom");
assert.ok(page.includes("width: 104"), "I-5.4 avatar 104px");
assert.ok(!/premium|harga|iklan/i.test(page), "I-5.5 tanpa Premium/harga/iklan");
assert.ok(!page.includes("kunci_jawaban") && !page.includes("pembahasan"), "I-5.5 tanpa kunci jawaban");
console.log("iris5.test: ALL PASS");
