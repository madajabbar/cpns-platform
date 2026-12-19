# Migrasi backend Vidya ke Vercel + Neon — runbook per irisan

Brief: IOFI-20261219-12, diprioritaskan IOFI-20261219-14.
Aturan keras: tanpa hapus data produksi, satu PR per irisan, Iofi tidak
merge sendiri (audit Moona), API lama (`api.akusedang.online`) tetap
fallback sampai cutover dinyatakan aman, secret hanya lewat env,
biaya Rp0 (Vercel Hobby + Neon Free).

## Irisan 1 — inventaris (selesai)

NestJS 25 endpoint + 1 route formasi Next; Postgres 8 tabel 150 baris
(users 61, user_progress 21, tracker_entries 2, leaderboard 21,
user_quota 43, payment_orders 0, user_entitlements 1,
payment_callback_log 1); formasi 28.683 baris seed JSON 38,6 MB;
tanpa cron/worker/websocket/upload.

## Irisan 2 — skema + lapisan data (PR ini)

- DDL yang dulu tertanam di `DbService.runMigrations()` diekstrak utuh
  ke `apps/api/src/db/migrations.ts` sebagai migrasi `0001_skema_awal`.
- Runner `apps/api/src/db/migrate.ts`: advisory lock, tabel
  `schema_migrations`, satu transaksi per migrasi, yang sudah tercatat
  dilewati. Startup API tetap memanggilnya seperti sebelumnya; CLI
  sekali jalan: `npm run migrate -w @cpns/api` (setelah build),
  memakai `DATABASE_URL_UNPOOLED` (direct) bila ada.
- Pool `apps/api/src/db/pool.ts`: connection string hanya dari env
  `DATABASE_URL`, max kecil (default 5, `PGPOOL_MAX` 1..10), SSL
  verifikasi penuh untuk Neon/`sslmode=require`, `channel_binding`
  dibuang (tidak didukung node-postgres).
- `.env.example` ditambah nama env Neon/Vercel (tanpa nilai).
- `outputFileTracingIncludes` memastikan JSON formasi ikut bundle
  function `/api/formasi-match`.

### Bukti rehearsal (Postgres 16 sekali pakai, localhost, bukan produksi)

1. Migrasi dari kosong: `migrasi diterapkan: 0001_skema_awal`.
2. Seed dummy representatif (`apps/api/scripts/rehearsal-migrasi.mjs`,
   menolak host non-localhost) lalu hitungan: users 3,
   user_progress 3, tracker_entries 2, leaderboard 3, user_quota 3,
   payment_orders 1, user_entitlements 1, payment_callback_log 1,
   schema_migrations 1.
3. Migrasi kedua: `dilewati (sudah jalan)`; seed ulang: hitungan sama.
4. Simulasi database lama (skema ada, `schema_migrations` belum ada):
   migrasi jalan sekali, hitungan tidak berubah — ini jalur pertama
   kali kode ini menyentuh database produksi/Neon hasil salinan.
5. Dua CLI migrasi paralel di database kosong: satu menerapkan, satu
   melewati, keduanya exit 0 (advisory lock bekerja).
6. PK terverifikasi: user_progress/leaderboard `(user_id, track)`,
   tracker_entries `(user_id, id)`, user_quota `(user_id, track, day)`.

### Strategi formasi — keputusan: tetap file JSON (untuk sekarang)

Diukur 19 Des 2026 di server boss:

| Ukuran | Nilai |
|---|---|
| `formasi_2026_seed.json` | 39.499.207 byte, 28.683 baris |
| gzip -9 | 3.387.614 byte |
| baca + parse JSON (5 run) | ±115–121 ms + 128–156 ms |
| heap per instance setelah parse | +±122 MB |
| scan exact-match di memori | ±5 ms (1.809 hasil untuk "akuntansi") |
| produksi sekarang | `GET /api/formasi-match` 200 (±2,7 dtk, cold) |

Alternatif Neon diukur di rehearsal yang sama: tabel JSONB 28.683
baris = 44 MB total (heap 35 MB; ±9% kuota Neon Free 0,5 GB), query
exact-match berindeks GIN 6–7 ms, tetapi ambil-semua 450 ms dan logika
matcher (Exact/Rumpun/Terbuka + urut kuota) harus ditulis ulang jadi
SQL + pipeline seed tiap data berubah.

Keputusan: file JSON dipertahankan — sudah terbukti jalan di Vercel
produksi, parse ±140 ms hanya saat cold start, scan 5 ms. Yang
ditambah di irisan ini hanya jaminan file tracing eksplisit.
Optimasi opsional irisan berikutnya: JSON ramping saat build (buang
field tak terpakai: 33,4 MB → 23,1 MB, gzip 3,06 → 2,30 MB) atau
pindah Neon bila data formasi mulai sering berubah / cold start
terbukti mengganggu. Implementasi penuhnya tidak dikerjakan di
irisan 2.

### Akses yang dicek di server boss (tanpa membaca kredensial)

- `vercel` CLI: tidak terpasang; direktori auth Vercel ada.
- `neonctl`: tidak terpasang. Env var Neon/Vercel/DATABASE: tidak ada
  di shell server.
- `gh`: login sebagai madajabbar (untuk PR).
- Docker + image `postgres:16-alpine` lokal: ada (rehearsal Rp0).

### Kebutuhan dari Boss (satu daftar, untuk irisan 3)

1. Project Neon (Free) — atau konfirmasi project yang sudah ada —
   region terdekat (mis. ap-southeast-1). Ambil dua connection string:
   pooled (host `-pooler`, untuk `DATABASE_URL`) dan direct (untuk
   `DATABASE_URL_UNPOOLED`). Jangan tempel di chat/repo: masukkan
   langsung ke env Vercel (Production + Preview) atau lewat formulir
   aman yang disiapkan.
2. Project Vercel untuk API (atau gabung project web yang ada sebagai
   function) + env: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`,
   `JWT_SECRET` produksi (nilai sama dengan API lama agar sesi tidak
   putus, atau terima semua user login ulang), `GOOGLE_SSO_ENABLED`,
   `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`
   baru, `NEXT_PUBLIC_API_URL` di project web.
3. Google Cloud Console: tambah redirect URI baru
   `https://journeyofvidya.akusedang.online/.../auth/google/callback`
   (jalur persis mengikuti bentuk API irisan 3) tanpa menghapus yang
   lama.
4. Jendela cutover + persetujuan DNS/domain setelah E2E preview hijau
   dan audit Moona. API lama tetap hidup sebagai fallback.

## Irisan berikutnya (belum dikerjakan)

3. API jadi Vercel Function di domain yang sama; salin data produksi
   ke Neon (pg_dump/restore terverifikasi hitungan per tabel sebelum
   dan sesudah; tanpa data pribadi di repo/laporan); frontend diarahkan
   lewat `NEXT_PUBLIC_API_URL`.
4. E2E preview: daftar/masuk email + Google, drill, try out, battle,
   formasi, leaderboard, profil/stempel.
5. Cutover + pantau; API lama dimatikan hanya atas perintah Mada.
