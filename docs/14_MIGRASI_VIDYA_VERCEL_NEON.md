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

## Irisan 3 — API Vercel Function (PR ini)

- NestJS berjalan sebagai Vercel Function entry tunggal
  `apps/api/api/index.js` -> handler ter-cache `src/serverless.ts`
  (instance Nest+Express dibuat sekali per instance function, prefix
  `/api`; IOFI-20261220-02 mengganti catch-all `[...path].js` tanpa
  rewrite — `/api`, `/health`, `/auth/*` 404 di routing layer — dengan
  rewrites eksplisit `/api` + `/api/:path*` + prefix bare
  `(auth|battle|health|leaderboard|me|payments)(/:path*)?` ke
  `/api/index.js`, handler menormalkan prefix bare ke `/api/...` dan
  `/api` polos ke `/api/health`; root `/` statis `public/index.html`).
  Catatan domain: `vidya-api.vercel.app` adalah domain production,
  bukan preview PR — selama PR belum merge dan deployment production
  dari `main` gagal, domain itu 404 walau preview READY; bukti luar
  di domain production baru bisa sesudah merge gerbang Moona.
  Project Vercel API: Root Directory `apps/api`,
  `vercel.json` di sana (install `npm install --include=dev` agar
  typescript devDependency tetap terpasang walau `NODE_ENV=production`,
  build `tsc` + `copy-shared.mjs`, `outputDirectory: public`, pola
  functions persis `api/index.js`, region `sin1`, maxDuration 30,
  `includeFiles: shared/**`; Node dipin `engines 24.x`).
  `apps/api/shared` adalah salinan ter-commit dari `shared/` root
  sebagai fallback bila file di luar Root Directory tidak ikut build
  Vercel — deployment production pertama vidya-api ERROR dan preview
  baru READY sesudah fallback ini + `outputDirectory` (IOFI-20261220-01,
  PR #73); sinkronisasi salinan dijaga test `vercel-config.spec.ts`,
  jadi perubahan bank soal wajib menyalin ulang ke `apps/api/shared`.
- Satu domain: web me-rewrite `/api/:path*` ke
  `<VIDYA_API_UPSTREAM>/api/:path*` hanya bila env server
  `VIDYA_API_UPSTREAM` diisi; `/api/formasi-match` filesystem tetap
  menang. Frontend `NEXT_PUBLIC_API_URL=/api` sesudah cutover;
  tanpa env fallback web sekarang relatif `/api`, bukan hardcode
  domain API lama — selama transisi isi env eksplisit di Vercel web
  (API lama) agar perilaku tidak berubah sebelum cutover.
- Migrasi TIDAK jalan saat startup/cold start serverless. Skema
  disiapkan sekali jalan: `npm run migrate -w @cpns/api` dengan
  `DATABASE_URL_UNPOOLED` (direct Neon) sebelum deploy/cutover.
  API lama tetap migrasi startup seperti semula
  (`RUN_MIGRATIONS_ON_STARTUP=false` untuk mematikan).
- Pool Neon pooled, default serverless max 2 per instance
  (`PGPOOL_MAX` menimpa, 1..10), SSL verifikasi penuh (irisan 2).
- Valkey TCP diganti backend ephemeral dari env `EPHEMERAL_STORE`
  (auto|postgres|upstash|valkey): auto = Upstash REST bila
  `UPSTASH_REDIS_REST_URL/TOKEN` ada; serverless tanpa Upstash =
  tabel TTL `ephemeral_kv` di Neon (migrasi `0002_ephemeral_kv`,
  pool yang sama, take atomik untuk state OAuth/kode sekali pakai,
  incr atomik untuk rate-limit/lockout); di luar serverless =
  Valkey lama, jadi API fallback tidak berubah. Penghapusan hanya
  per kunci; tidak ada bulk DELETE. Baris kedaluwarsa tertimpa saat
  kunci dipakai lagi (semantik dinilai dari `expires_at`).
- Bank soal `shared/questions` server-only: build menyalin `shared/`
  ke `apps/api/shared` (gitignore) agar ter-trace ke bundle function;
  web tidak mengimpornya. Payload battle tetap tanpa
  kunci/pembahasan/skor.
- `CORS_ORIGINS` dan `WEB_BASE_URL` dari env. `WEB_BASE_URL` kosong
  diturunkan dari origin `GOOGLE_REDIRECT_URI` (bentuk satu domain
  `https://journeyofvidya.akusedang.online/api/auth/google/callback`);
  API lama wajib mengisi `WEB_BASE_URL=https://akusedang.online`.
- Payments tetap dorman (`PAYMENTS_ENABLED` tidak dihidupkan,
  checkout 503), login email + Google tidak berubah alurnya.

### Bukti lokal irisan 3 (Postgres 16 sekali pakai, localhost)

1. Migrasi dari kosong menerapkan `0001_skema_awal` +
   `0002_ephemeral_kv`; jalan kedua keduanya dilewati.
2. Smoke handler function (`apps/api/scripts/smoke-serverless.mjs`,
   menolak host non-localhost) 13/13: health, register+login email,
   `/auth/me`, leaderboard, battle meta, battle questions tanpa
   kunci/pembahasan/skor, checkout dorman 503, Google dorman 404,
   ephemeral set/get/take-sekali/incr/TTL/kedaluwarsa.
3. Cold start lokal (require + bootstrap Nest + health pertama)
   ±363 ms, warm ±3 ms di server boss — angka Vercel sebenarnya
   baru terbukti di preview.
4. Bundle terisolasi (hanya `dist/` + `api/` + `shared/` salinan +
   node_modules) menjalankan smoke yang sama 13/13, membuktikan
   bank soal ikut bundle function tanpa repo root.
5. Test API 136/136 (121 lama + parity serverless + ephemeral/config).

### Kebutuhan dari Boss (satu daftar, blokir preview/cutover)

1. Project Neon Free (region terdekat, mis. ap-southeast-1) +
   connection string pooled (`DATABASE_URL`) dan direct
   (`DATABASE_URL_UNPOOLED`) diisi langsung ke env Vercel project
   API (Production + Preview), jangan ditempel di chat/repo.
2. Project Vercel API baru dari repo ini, Root Directory `apps/api`,
   env: `DATABASE_URL`, `JWT_SECRET` (sama dengan API lama agar sesi
   tidak putus, atau terima login ulang), `GOOGLE_SSO_ENABLED`,
   `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
   `GOOGLE_REDIRECT_URI=https://journeyofvidya.akusedang.online/api/auth/google/callback`,
   `CORS_ORIGINS=https://journeyofvidya.akusedang.online`.
   `EPHEMERAL_STORE` boleh kosong (auto = tabel PG TTL) atau isi
   Upstash bila ingin Redis REST.
3. Google Cloud Console: tambah redirect URI baru di atas tanpa
   menghapus yang lama.
4. Project web: `VIDYA_API_UPSTREAM=https://<project-api>.vercel.app`
   dan `NEXT_PUBLIC_API_URL=/api` HANYA saat cutover; sebelum itu
   pastikan `NEXT_PUBLIC_API_URL` eksplisit menunjuk API lama.
5. Salin data produksi ke Neon + verifikasi hitungan (irisan
   berikutnya, sebelum E2E preview bermakna), lalu jendela cutover.
   API lama tetap fallback sampai Moona menyatakan aman.

## Irisan 4 — salin data + E2E preview + runbook cutover

- `apps/api/src/db/copy-data.ts` + CLI `npm run copy-data -w @cpns/api`:
  dry-run adalah default (hanya membaca sumber dalam transaksi
  READ ONLY, mencetak hitungan + checksum SHA-256 per tabel).
  Penulisan hanya dengan `--apply`: upsert idempoten 8 tabel dalam
  satu transaksi target, tanpa DELETE/TRUNCATE/DROP; baris target
  ekstra tidak disentuh dan dilaporkan. Sesudah salin, checksum
  baris tersalin diverifikasi sama dengan sumber; gagal = rollback.
  Sumber = target ditolak. Env: `SOURCE_DATABASE_URL`,
  `TARGET_DATABASE_URL` (atau `DATABASE_URL_UNPOOLED`/`DATABASE_URL`).
  Isi baris dan connection string tidak pernah dicetak.
- `apps/api/scripts/e2e-preview.mjs` (`npm run e2e:preview -w @cpns/api`):
  harness E2E preview — health, daftar/masuk email, profil, drill,
  try out, battle benar+salah (kunci hanya dari respons check),
  progres xp/streak, leaderboard, formasi Hukum + landing bila
  `E2E_WEB_BASE` diisi. Membuat satu akun uji, jadi wajib
  `E2E_ALLOW_WRITE=1` dan menolak host produksi tanpa
  `E2E_ALLOW_PRODUCTION=1`.
- Bukti rehearsal lokal (2 Postgres sekali pakai): migrasi kedua
  sisi, seed dummy 3/3/2/3/1/1/3/1, dry-run, apply checksum cocok
  8/8 tabel, apply kedua idempoten hitungan tetap, sumber=target
  ditolak. E2E lokal handler serverless + web build produksi:
  14/14 lulus. Test API 141/141, web 19 file, lint+build hijau.

### Env yang dibutuhkan (nama saja, nilai hanya di env platform)

Project Vercel API (Root Directory `apps/api`): `DATABASE_URL`
(pooled Neon), `DATABASE_URL_UNPOOLED` (direct, untuk migrasi +
salin data), `JWT_SECRET` (BARU acak kuat per brief 15; sesi lama
logout sekali, diterima), `GOOGLE_SSO_ENABLED`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`,
`GOOGLE_REDIRECT_URI=https://journeyofvidya.akusedang.online/api/auth/google/callback`,
`CORS_ORIGINS=https://journeyofvidya.akusedang.online`,
`WEB_BASE_URL=https://journeyofvidya.akusedang.online`,
`EPHEMERAL_STORE` (kosong = tabel TTL Neon), `PAYMENTS_ENABLED=false`.
Project web: `VIDYA_API_UPSTREAM=https://<project-api>.vercel.app`,
`NEXT_PUBLIC_API_URL=/api` hanya saat cutover (sebelum itu eksplisit
ke API lama). Turnstile bila diaktifkan: `TURNSTILE_ENABLED`,
`TURNSTILE_SECRET_KEY` + hostname preview/produksi.

### Langkah cutover (sesudah audit Mama + E2E preview hijau)

1. Mama/Zeta siapkan project Neon Free + project Vercel API + env di
   atas; tambah redirect URI Google baru tanpa menghapus lama.
2. Jalankan migrasi skema ke Neon (`npm run migrate -w @cpns/api`
   dengan `DATABASE_URL_UNPOOLED` Neon).
3. Dry-run salin data dari API lama, cocokkan hitungan baseline
   inventaris; lalu freeze tulis singkat, `--apply`, verifikasi
   checksum 8/8 dan hitungan sebelum/sesudah.
4. Deploy preview API+web, jalankan E2E harness ke preview
   (`E2E_ALLOW_WRITE=1`), uji Google manual di preview.
5. Cutover: set env web ke API baru, redeploy web, smoke produksi
   (health, masuk, battle, formasi, leaderboard, profil).
6. API lama tetap hidup sebagai fallback sampai Mama menyatakan
   cutover aman; rollback = kembalikan env web ke API lama +
   redeploy. API lama dimatikan hanya atas perintah Mada.

## Irisan berikutnya

5. Eksekusi cutover di atas oleh Mama/Zeta/Boss (akses platform
   tidak ada di shell server: Vercel logged out, neonctl absen),
   lalu pantau; API lama dimatikan hanya atas perintah Mada.
