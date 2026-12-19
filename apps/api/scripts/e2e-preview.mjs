/**
 * Harness E2E preview irisan 4 migrasi Vercel+Neon.
 * Menguji API preview (dan web preview bila E2E_WEB_BASE diisi):
 * daftar/masuk email, drill, try out, battle benar+salah tanpa
 * bocoran kunci sebelum menjawab, formasi Hukum, leaderboard,
 * profil + progres/stempel.
 *
 * Membuat SATU akun uji sekali pakai di target, jadi wajib
 * E2E_ALLOW_WRITE=1 dan target harus preview/rehearsal, bukan
 * produksi live. Kredensial akun uji digenerate acak di memori dan
 * tidak dicetak.
 *
 * Pakai: E2E_ALLOW_WRITE=1 E2E_API_BASE=https://<preview>/api \
 *        E2E_WEB_BASE=https://<web-preview> node apps/api/scripts/e2e-preview.mjs
 */
import { randomBytes } from "node:crypto";

const apiBase = (process.env.E2E_API_BASE ?? "").replace(/\/$/, "");
const webBase = (process.env.E2E_WEB_BASE ?? "").replace(/\/$/, "");
if (!apiBase) { console.error("E2E_API_BASE tidak diatur."); process.exit(1); }
if (process.env.E2E_ALLOW_WRITE !== "1") {
  console.error("DITOLAK: set E2E_ALLOW_WRITE=1 (harness membuat akun uji di target preview).");
  process.exit(1);
}
if (/journeyofvidya\.akusedang\.online|api\.akusedang\.online/.test(apiBase) &&
    process.env.E2E_ALLOW_PRODUCTION !== "1") {
  console.error("DITOLAK: target terlihat produksi; set E2E_ALLOW_PRODUCTION=1 hanya atas perintah eksplisit.");
  process.exit(1);
}

const hasil = [];
function cek(nama, kondisi, detail = "") {
  hasil.push({ nama, ok: Boolean(kondisi) });
  console.log(`${kondisi ? "OK  " : "GAGAL"} ${nama}${detail ? ` (${detail})` : ""}`);
}
async function req(base, path, opts = {}) {
  const res = await fetch(`${base}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers ?? {}) },
  });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* bukan JSON */ }
  return { status: res.status, body, text };
}
const bocor = (text) =>
  text.includes("kunci_jawaban") || text.includes("pembahasan") || text.includes('"skor"');

const email = `e2e-${Date.now()}-${randomBytes(3).toString("hex")}@example.local`;
const password = randomBytes(18).toString("base64url");

const health = await req(apiBase, "/health");
cek("health 200", health.status === 200 && health.body?.status === "ok", `status=${health.status}`);

const daftar = await req(apiBase, "/auth/register", {
  method: "POST",
  body: JSON.stringify({ email, password, nama: "Petualang E2E" }),
});
cek("daftar email + token", [200, 201].includes(daftar.status) && daftar.body?.token, `status=${daftar.status}`);

const masuk = await req(apiBase, "/auth/login", {
  method: "POST",
  body: JSON.stringify({ email, password }),
});
cek("masuk email + token", masuk.status === 200 && masuk.body?.token, `status=${masuk.status}`);
const auth = { Authorization: `Bearer ${masuk.body?.token}` };

const profil = await req(apiBase, "/me/profile", { headers: auth });
cek("profil terbaca", profil.status === 200 && profil.body?.email === email, `status=${profil.status}`);

const drill = await req(apiBase, "/battle/questions?mode=drill&subtes=TWK&track=cpns", { headers: auth });
cek("drill soal tampil tanpa bocoran", drill.status === 200 && Array.isArray(drill.body) &&
  drill.body.length > 0 && !bocor(drill.text), `status=${drill.status} n=${drill.body?.length}`);

const tryout = await req(apiBase, "/battle/questions?mode=boss&tryout=1&track=cpns", { headers: auth });
cek("try out soal tampil tanpa bocoran", tryout.status === 200 && Array.isArray(tryout.body) &&
  tryout.body.length > 0 && !bocor(tryout.text), `status=${tryout.status} n=${tryout.body?.length}`);

// Battle benar + salah: jawab opsi pertama, kunci terungkap HANYA dari
// respons check; lalu buktikan jalur sebaliknya pada soal yang sama/berikut.
const soal = drill.body?.[0];
let benarOk = false, salahOk = false;
if (soal?.id && soal?.opsi?.length) {
  const pertama = await req(apiBase, "/battle/check", {
    method: "POST", headers: auth,
    body: JSON.stringify({ questionId: soal.id, kunci: soal.opsi[0].kunci }),
  });
  const kunci = pertama.body?.kunci_jawaban;
  if (pertama.body?.benar === true) {
    benarOk = true;
    const lain = soal.opsi.find((o) => o.kunci !== kunci);
    const salah = await req(apiBase, "/battle/check", {
      method: "POST", headers: auth,
      body: JSON.stringify({ questionId: soal.id, kunci: lain.kunci }),
    });
    salahOk = salah.body?.benar === false;
  } else if (pertama.body?.benar === false && kunci) {
    salahOk = true;
    const benar = await req(apiBase, "/battle/check", {
      method: "POST", headers: auth,
      body: JSON.stringify({ questionId: soal.id, kunci }),
    });
    benarOk = benar.body?.benar === true;
  }
}
cek("battle jawaban benar dinilai benar", benarOk);
cek("battle jawaban salah dinilai salah", salahOk);

const progresBaru = { name: "Petualang E2E", xp: 250, streak: 7, lastActiveDate: new Date().toISOString().slice(0, 10), wrongIds: [], lastBoss: null };
const simpan = await req(apiBase, "/me/progress?track=cpns", {
  method: "PUT", headers: auth, body: JSON.stringify(progresBaru),
});
cek("simpan progres (xp/streak untuk stempel)", simpan.status === 200, `status=${simpan.status}`);
const baca = await req(apiBase, "/me/progress?track=cpns", { headers: auth });
cek("progres terbaca kembali xp=250 streak=7",
  baca.status === 200 && baca.body?.data?.xp === 250 && baca.body?.data?.streak === 7,
  `status=${baca.status}`);

const lb = await req(apiBase, "/leaderboard?track=cpns");
cek("leaderboard tampil", lb.status === 200 && Array.isArray(lb.body), `status=${lb.status}`);
const lbSaya = await req(apiBase, "/me/leaderboard?track=cpns", { headers: auth });
cek("leaderboard saya xp=250", lbSaya.status === 200 && lbSaya.body?.xp === 250, `status=${lbSaya.status}`);

if (webBase) {
  const formasi = await req(webBase, "/api/formasi-match?q=Hukum&limit=5");
  const groups = formasi.body?.groups;
  const adaHasil = groups && JSON.stringify(groups).length > 10;
  cek("formasi Hukum hasil tampil", formasi.status === 200 && formasi.body?.prodi && adaHasil,
    `status=${formasi.status} prodi=${formasi.body?.prodi?.nama ?? formasi.body?.prodi ?? "-"}`);
  const landing = await fetch(`${webBase}/`);
  cek("landing web 200", landing.status === 200, `status=${landing.status}`);
} else {
  console.log("LEWAT formasi/landing: E2E_WEB_BASE tidak diisi.");
}

const gagal = hasil.filter((h) => !h.ok);
console.log(JSON.stringify({ lulus: hasil.length - gagal.length, total: hasil.length }));
if (gagal.length) process.exitCode = 1;
