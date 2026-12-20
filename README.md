# Journey of Vidya

Latihan SKD CPNS bergaya RPG + pencarian formasi per jurusan. **Gratis semua** — situs live: https://journeyofvidya.akusedang.online

Monorepo: web Next.js + API NestJS, ter-deploy di Vercel + Neon Postgres.

## Struktur

```
apps/web     # Next.js (TypeScript, App Router) — antarmuka
apps/api     # NestJS (TypeScript) — backend/API
worker/      # crawler Python (placeholder)
design/      # aset desain
```

## Prasyarat

- Node.js 20+ (disarankan 24)
- npm 10+
- Docker + Docker Compose v2 (untuk PostgreSQL, Valkey, PgBouncer)

## Menjalankan Secara Lokal

1. **Siapkan variabel lingkungan**

   ```
   cp .env.example .env
   ```

   Isi nilai di `.env` (contoh ada di komentar `.env.example`).

2. **Jalankan layanan database & cache**

   ```
   docker compose up -d
   ```

   Ini menjalankan PostgreSQL 18, Valkey, dan PgBouncer.
   Periksa status dengan `docker compose ps`.

3. **Install dependensi**

   ```
   npm install
   ```

4. **Jalankan API (NestJS)**

   ```
   npm run dev -w @cpns/api
   ```

   Endpoint health: http://localhost:3001/health → `{"status":"ok"}`
   (port dapat diubah lewat `API_PORT` di `.env`).

5. **Jalankan Web (Next.js)** — terminal terpisah

   ```
   npm run dev -w @cpns/web
   ```

   Buka http://localhost:3000 (port dapat diubah lewat `WEB_PORT`).

## Skrip Umum (dari root)

```
npm run build   # build semua workspace
npm run test    # jalankan test semua workspace
npm run lint    # type-check semua workspace
```

## Endpoint API

| Method | Path     | Deskripsi        |
|--------|----------|------------------|
| GET    | /health  | Status layanan   |

## Catatan Fondasi

- API **belum** terhubung ke database — hanya fondasi. Koneksi `DATABASE_URL`
  akan dipakai pada iterasi berikutnya.
- Port default: web `3000`, api `3001`, postgres `5432`, valkey `6379`,
  pgbouncer `6432`.

## Donasi

Journey of Vidya gratis untuk semua, tanpa kunci fitur. Donasi sukarela buat biaya server diterima lewat tombol donasi di situs bila terpasang (env `NEXT_PUBLIC_DONATION_URL`); tanpa donasi pun semua tetap terbuka.

## Lisensi

Perangkat lunak bebas berlisensi [GNU AGPL-3.0](LICENSE).
