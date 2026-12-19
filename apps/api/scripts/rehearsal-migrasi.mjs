/**
 * Rehearsal migrasi di Postgres SEKALI PAKAI (irisan 2, IOFI-20261219-14/12).
 *
 * Menanam data dummy representatif (bukan data produksi) secara
 * idempoten lalu mencetak hitungan baris per tabel. Dipakai untuk
 * membuktikan: migrasi dari kosong jalan, jalan dua kali tidak
 * mengubah apa pun, dan hitungan stabil.
 *
 * Pengaman keras: menolak host non-localhost agar tidak pernah
 * menyentuh database produksi/Neon.
 *
 * Pakai: DATABASE_URL=postgres://postgres@127.0.0.1:55432/vidya_rehearsal \
 *        node apps/api/scripts/rehearsal-migrasi.mjs
 */
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL tidak diatur.");
  process.exit(1);
}
const host = new URL(url).hostname;
if (!["127.0.0.1", "localhost", "::1"].includes(host)) {
  console.error(`DITOLAK: rehearsal hanya untuk localhost, bukan ${host}.`);
  process.exit(1);
}

const U1 = "11111111-1111-4111-8111-111111111111";
const U2 = "22222222-2222-4222-8222-222222222222";
const U3 = "33333333-3333-4333-8333-333333333333";

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query(
    `INSERT INTO users (id, email, password_hash, nama, google_sub) VALUES
       ($1, 'dummy1@rehearsal.local', 'bukan-hash-asli', 'Dummy Satu', NULL),
       ($2, 'dummy2@rehearsal.local', NULL, 'Dummy Google', 'google-sub-dummy'),
       ($3, 'dummy3@rehearsal.local', 'bukan-hash-asli', 'Dummy Tiga', NULL)
     ON CONFLICT (id) DO NOTHING`,
    [U1, U2, U3],
  );
  await client.query(
    `INSERT INTO user_progress (user_id, track, data) VALUES
       ($1, 'cpns', '{"xp": 120, "level": 3}'),
       ($1, 'utbk', '{"xp": 40, "level": 1}'),
       ($2, 'cpns', '{"xp": 300, "level": 5}')
     ON CONFLICT (user_id, track) DO NOTHING`,
    [U1, U2],
  );
  await client.query(
    `INSERT INTO tracker_entries (id, user_id, formasi_id, status, snapshot) VALUES
       ('trk-1', $1, 'formasi-dummy-1', 'tersimpan', '{"instansi": "Dummy"}'),
       ('trk-2', $1, 'formasi-dummy-2', 'dilamar', '{"instansi": "Dummy"}')
     ON CONFLICT (user_id, id) DO NOTHING`,
    [U1],
  );
  await client.query(
    `INSERT INTO leaderboard (user_id, track, nama, xp, level, boss_score) VALUES
       ($1, 'cpns', 'Dummy Satu', 120, 3, 80),
       ($2, 'cpns', 'Dummy Google', 300, 5, 150),
       ($3, 'utbk', 'Dummy Tiga', 60, 2, 30)
     ON CONFLICT (user_id, track) DO NOTHING`,
    [U1, U2, U3],
  );
  await client.query(
    `INSERT INTO user_quota (user_id, track, day, sessions_used, sessions_bonus) VALUES
       ($1, 'cpns', '2026-12-19', 2, 1),
       ($2, 'cpns', '2026-12-19', 3, 0),
       ($3, 'utbk', '2026-12-19', 1, 0)
     ON CONFLICT (user_id, track, day) DO NOTHING`,
    [U1, U2, U3],
  );
  await client.query(
    `INSERT INTO payment_orders (id, user_id, merchant_order_id, jumlah, status)
     VALUES ('44444444-4444-4444-8444-444444444444', $1, 'ORDER-DUMMY-1', 0, 'pending')
     ON CONFLICT (id) DO NOTHING`,
    [U1],
  );
  await client.query(
    `INSERT INTO user_entitlements (id, user_id, jenis, sumber, aktif_dari, aktif_sampai)
     VALUES ('55555555-5555-4555-8555-555555555555', $1, 'premium', 'rehearsal',
             now(), now() + interval '30 days')
     ON CONFLICT (id) DO NOTHING`,
    [U2],
  );
  await client.query(
    `INSERT INTO payment_callback_log (id, merchant_order_id, verified, payload)
     VALUES ('66666666-6666-4666-8666-666666666666', 'ORDER-DUMMY-1', true, '{"dummy": true}')
     ON CONFLICT (id) DO NOTHING`,
  );

  const tables = [
    "users",
    "user_progress",
    "tracker_entries",
    "leaderboard",
    "user_quota",
    "payment_orders",
    "user_entitlements",
    "payment_callback_log",
    "schema_migrations",
  ];
  for (const t of tables) {
    const r = await client.query(`SELECT count(*)::int AS n FROM ${t}`);
    console.log(`${t}: ${r.rows[0].n}`);
  }
} finally {
  await client.end();
}
