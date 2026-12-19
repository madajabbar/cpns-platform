/**
 * Smoke jalur Vercel Function secara lokal (irisan 3): memanggil
 * handler yang sama dengan apps/api/api/[...path].js lewat HTTP,
 * melawan Postgres SEKALI PAKAI di localhost.
 *
 * Prasyarat: npm run build -w @cpns/api && node scripts/copy-shared.mjs
 *             DATABASE_URL=postgres://...@127.0.0.1:.../... npm run migrate
 * Pakai:      DATABASE_URL=postgres://...@127.0.0.1:.../... \
 *               node apps/api/scripts/smoke-serverless.mjs
 * Menolak host non-localhost agar tidak menyentuh produksi/Neon.
 * Mengukur cold start (require + bootstrap Nest + request pertama)
 * dan warm invocation berikutnya pada instance cache yang sama.
 */
import { createServer } from "node:http";
import { createRequire } from "node:module";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL tidak diatur.");
  process.exit(1);
}
const host = new URL(url).hostname;
if (!["127.0.0.1", "localhost", "::1"].includes(host)) {
  console.error(`DITOLAK: smoke hanya untuk localhost, bukan ${host}.`);
  process.exit(1);
}
process.env.JWT_SECRET ??= "rahasia-smoke-lokal-bukan-produksi";
process.env.EPHEMERAL_STORE = "postgres";
process.env.VIDYA_SERVERLESS = "1";
process.env.PAYMENTS_ENABLED = "false";
delete process.env.GOOGLE_SSO_ENABLED;

const require = createRequire(import.meta.url);
const t0 = performance.now();
const handler = require("../api/[...path].js");
const server = createServer((req, res) => void handler(req, res));
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const hasil = [];
function cek(nama, kondisi, detail = "") {
  hasil.push({ nama, ok: Boolean(kondisi), detail });
  if (!kondisi) console.error(`GAGAL: ${nama} ${detail}`);
}
async function req(path, opts = {}) {
  const res = await fetch(`${base}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers ?? {}) },
  });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* bukan JSON */ }
  return { status: res.status, body, text };
}

try {
  const health = await req("/api/health");
  const coldMs = Math.round(performance.now() - t0);
  cek("cold GET /api/health 200", health.status === 200 && health.body?.status === "ok");
  const tWarm = performance.now();
  await req("/api/health");
  const warmMs = Math.round(performance.now() - tWarm);
  console.log(`cold start (require+bootstrap+health): ${coldMs} ms; warm health: ${warmMs} ms`);

  const email = `smoke-${Date.now()}@example.local`;
  const daftar = await req("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password: "kata-sandi-smoke-123", nama: "Smoke" }),
  });
  cek("register email 201/200 + token", [200, 201].includes(daftar.status) && daftar.body?.token, `status=${daftar.status}`);
  const masuk = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "kata-sandi-smoke-123" }),
  });
  cek("login email 200 + token", masuk.status === 200 && masuk.body?.token, `status=${masuk.status}`);
  const token = masuk.body?.token;
  const auth = { Authorization: `Bearer ${token}` };

  const me = await req("/api/auth/me", { headers: auth });
  cek("GET /api/auth/me", me.status === 200 && me.body?.email === email, `status=${me.status}`);

  const lb = await req("/api/leaderboard");
  cek("GET /api/leaderboard 200 array", lb.status === 200 && Array.isArray(lb.body), `status=${lb.status}`);

  const meta = await req("/api/battle/meta", { headers: auth });
  cek("GET /api/battle/meta (shared terbaca)", meta.status === 200 && Array.isArray(meta.body) && meta.body.length > 0, `status=${meta.status}`);

  const soal = await req("/api/battle/questions?mode=drill&subtes=TWK", { headers: auth });
  const bocor = soal.text.includes("kunci_jawaban") || soal.text.includes("pembahasan") || soal.text.includes('"skor"');
  cek("battle questions tanpa kunci/pembahasan/skor", soal.status === 200 && Array.isArray(soal.body) && soal.body.length > 0 && !bocor, `status=${soal.status} bocor=${bocor}`);

  const checkout = await req("/api/payments/checkout", { method: "POST", headers: auth, body: "{}" });
  cek("payments dorman: checkout 503", checkout.status === 503, `status=${checkout.status}`);

  const google = await req("/api/auth/google");
  cek("google dorman tanpa env: 404", google.status === 404, `status=${google.status}`);

  // Store ephemeral Postgres langsung: TTL, take sekali pakai, incr.
  const { PostgresEphemeralStore } = require("../dist/store/ephemeral-store.js");
  const pg = require("pg");
  const pool = new pg.Pool({ connectionString: url, max: 2 });
  const store = new PostgresEphemeralStore(pool);
  await store.set("smoke:state", "1", 60);
  cek("ephemeral set/get", (await store.get("smoke:state")) === "1");
  cek("ephemeral take sekali", (await store.take("smoke:state")) === "1" && (await store.take("smoke:state")) === null);
  const n1 = await store.incr("smoke:rl", 60);
  const n2 = await store.incr("smoke:rl", 60);
  cek("ephemeral incr 1->2 + ttl", n1 === 1 && n2 === 2 && (await store.ttl("smoke:rl")) > 0, `${n1},${n2}`);
  await store.set("smoke:exp", "x", 1);
  await new Promise((r) => setTimeout(r, 1200));
  cek("ephemeral kedaluwarsa", (await store.get("smoke:exp")) === null);
  await store.del("smoke:rl");
  await pool.end();

  const gagal = hasil.filter((h) => !h.ok);
  console.log(JSON.stringify({ coldMs, warmMs, lulus: hasil.length - gagal.length, total: hasil.length }, null, 2));
  if (gagal.length) process.exitCode = 1;
} finally {
  server.close();
}
