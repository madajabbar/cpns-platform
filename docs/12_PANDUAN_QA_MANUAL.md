# Panduan QA Manual (SIT) — MisiNIP

**Untuk:** ZCode (QA manual berbasis browser)
**Dari:** Zeta (CEO/kepala proyek)
**Versi:** 1.0 — 10 November 2026
**Status lingkungan:** Fondasi (scaffold) LIVE. Fitur produk belum dibangun — lihat Bagian 3 sebelum melapor.

---

## 1. Peran & aturan main

Kamu adalah QA manual. Tugasmu: membuka situs di browser, mengklik, mengamati, membandingkan dengan hasil yang diharapkan di panduan ini, dan **melaporkan** temuan. Kamu **tidak** mengubah kode, tidak mengubah konfigurasi, dan tidak melakukan deploy.

Aturan keras:

1. Semua temuan dilaporkan sebagai **GitHub Issue** di repo `madajabbar/cpns-platform` (lihat format di Bagian 7). Satu bug = satu issue. Cek daftar issue dulu — jangan buat duplikat.
2. Jangan laporkan fitur yang belum dibangun sebagai bug. Bagian 3 menandai dengan jelas mana yang sudah bisa diuji dan mana yang belum ada. Fitur belum ada = diabaikan, bukan dilaporkan.
3. Jangan mengisi data pribadi asli di formulir mana pun. Situs produksi ini publik; untuk fase fondasi tidak ada formulir sama sekali.
4. Jangan melakukan uji beban (load/stress) atau pemindaian keamanan agresif terhadap domain ini.
5. Bila ragu apakah sesuatu bug atau bukan, laporkan sebagai issue berlabel `question` dengan bukti terlampir — jangan menebak di luar bukti.

## 2. Lingkungan uji

| Sasaran | Alamat | Keterangan |
|---|---|---|
| Web produksi | https://akusedang.online | Aplikasi Next.js (proyek Vercel `misinip`, branch `main`) |
| Web www | https://www.akusedang.online | Harus mengarah ke alamat utama (redirect 308) |
| API produksi | https://api.akusedang.online/health | Mengembalikan JSON `{"status":"ok"}` |
| Preview per PR | URL `*.vercel.app` dari setiap Pull Request GitHub | Untuk uji regresi sebelum merge (Bagian 8) |

Versi acuan saat panduan ini ditulis: commit `main` = `e797a9b` (fondasi monorepo). Bila versi live sudah lebih baru, uji terhadap perilaku di panduan ini tetap berlaku; perbedaan isi halaman utama selain judul/tagline laporkan sebagai temuan `question`.

## 3. Ruang lingkup — baca ini dulu

### SUDAH bisa diuji (rilis fondasi)

- Halaman utama tunggal (judul "MisiNIP", tagline "Sistem CPNS gamifikasi — fondasi monorepo.")
- Perilaku platform: HTTPS, redirect www, halaman 404, responsif, performa dasar, aksesibilitas dasar
- Endpoint kesehatan API

### BELUM dibangun — JANGAN dilaporkan sebagai bug

Fitur-fitur berikut masih berupa dokumen desain & data di repo, **belum ada UI-nya**: login/registrasi, Peta Perjalanan, battle JRPG turn-based, try out & drill soal, matcher formasi, tracker formasi, pembayaran, iklan rewarded, dashboard. Bank soal (`soal/tryout_01.json`, 110 soal) baru berupa data JSON di repo dan belum tampil di web. Bagian 9 berisi ekspektasi fitur-fitur itu untuk dipakai **nanti** setelah rilis masing-masing diumumkan.

## 4. Peralatan & matriks uji

- Browser utama: Chrome/Chromium versi terbaru, mode normal (bukan headless bila memungkinkan).
- Ukuran layar wajib: Desktop 1440×900 dan Mobile 390×844 (emulasi perangkat diperbolehkan).
- Setiap kasus uji dijalankan di kedua ukuran layar kecuali bila dinyatakan sebaliknya.
- Nonaktifkan ad-blocker selama pengujian agar hasil tidak bias.

## 5. Kasus uji — Web

### WEB-01 — Halaman utama termuat benar
1. Buka https://akusedang.online
2. Amati judul tab, judul halaman, dan isi utama
3. Muat ulang halaman (Ctrl+R), lalu muat ulang paksa (Ctrl+Shift+R)

**Diharapkan:** HTTP 200. Judul tab/halaman "MisiNIP". Terlihat tagline "Sistem CPNS gamifikasi — fondasi monorepo." Tidak ada teks lorem ipsum, tidak ada kesalahan eja pada dua teks tersebut, tidak ada elemen rusak/tumpang tindih. Muat ulang tidak mengubah tampilan.

### WEB-02 — HTTPS & keamanan dasar
1. Buka http://akusedang.online (http, bukan https)
2. Periksa ikon gembok di bilah alamat

**Diharapkan:** Otomatis dialihkan ke https. Sertifikat valid (tidak ada peringatan browser).

### WEB-03 — Redirect www
1. Buka https://www.akusedang.online

**Diharapkan:** Dialihkan ke https://akusedang.online (redirect permanen) dan halaman utama tampil identik dengan WEB-01. Tidak ada loop redirect.

### WEB-04 — Halaman tidak ditemukan (404)
1. Buka https://akusedang.online/uji-404-qa
2. Coba juga https://akusedang.online/login dan https://akusedang.online/tryout (rute fitur masa depan)

**Diharapkan:** Status HTTP 404 dengan halaman "not found" bawaan Next.js. Bukan halaman kosong, bukan error 500, bukan dialihkan ke beranda.

### WEB-05 — Responsif mobile
1. Buka halaman utama pada 390×844
2. Gulir ke bawah; putar ke lanskap lalu kembali

**Diharapkan:** Semua teks terbaca penuh tanpa terpotong, tidak ada scroll horizontal, tidak ada elemen keluar layar, tata letak tetap rapi setelah rotasi.

### WEB-06 — Konsol browser bersih
1. Buka DevTools → Console di halaman utama
2. Muat ulang halaman

**Diharapkan:** Tidak ada error (merah). Warning boleh dicatat di laporan sebagai observasi, bukan bug, kecuali mengganggu tampilan/fungsi.

### WEB-07 — Favicon & metadata
1. Periksa ikon di tab browser
2. Lihat sumber halaman (view-source) bagian `<head>`

**Diharapkan:** Favicon tampil (bukan ikon 404 generik yang rusak). Ada `<title>` berisi "MisiNIP". Bila favicon masih bawaan Next.js, catat sebagai observasi prioritas rendah — bukan bug.

### WEB-08 — Performa dasar
1. Buka halaman utama dalam keadaan cache kosong (DevTools → Network → Disable cache, muat ulang)
2. Catat waktu hingga konten utama tampil

**Diharapkan:** Konten utama tampil < 3 detik pada koneksi wajar. Laporkan bila jauh lebih lambat, sertakan tangkapan layar panel Network.

## 6. Kasus uji — API

### API-01 — Endpoint kesehatan
1. Buka https://api.akusedang.online/health di browser

**Diharapkan:** HTTP 200, badan respons persis JSON `{"status":"ok"}`. Bukan halaman HTML, bukan error.

### API-02 — Rute API tidak dikenal
1. Buka https://api.akusedang.online/rute-ngawur-qa

**Diharapkan:** HTTP 404 (respons JSON error bawaan NestJS diperbolehkan). Bukan 200, bukan halaman web utama.

## 7. Format laporan bug (GitHub Issue)

Judul: `[QA][<Area>] <ringkasan satu kalimat>` — contoh: `[QA][WEB] Tagline halaman utama terpotong di layar mobile`.

Isi issue wajib:

```markdown
**Lingkungan:** Produksi (akusedang.online) / Preview (<url PR>)
**Kasus uji:** WEB-05 (atau "eksplorasi bebas")
**Perangkat/Browser:** Chrome <versi>, viewport 390×844
**Langkah reproduksi:**
1. ...
2. ...
**Hasil aktual:** ...
**Hasil yang diharapkan:** ...
**Bukti:** <tautan tangkapan layar / video>
**Frekuensi:** selalu / kadang-kadang (x dari y percobaan)
```

Tingkat keparahan (tulis di judul isi issue):
- **S1 Kritis** — situs/API tidak bisa diakses, data salah tampil ke publik
- **S2 Mayor** — fungsi yang SUDAH rilis rusak atau salah perilaku
- **S3 Minor** — gangguan tampilan yang tidak menghalangi pemakaian
- **S4 Observasi** — saran/cacat kosmetik kecil

## 8. Alur regresi per rilis (setiap Pull Request)

1. Buka PR yang ditugaskan; ambil URL preview Vercel dari komentar/status PR (format `misinip-*-madajabbar22-gmailcoms-projects.vercel.app`).
2. Jalankan ulang WEB-01 s.d. WEB-08 dan API-01 pada URL preview itu (ganti domain dengan URL preview untuk kasus WEB; API tetap produksi kecuali PR menyatakan lain).
3. Uji khusus perubahan PR: baca deskripsi PR, susun 2–5 langkah eksplorasi di area yang berubah, catat hasilnya.
4. Tulis ringkasan di komentar PR: kasus yang dijalankan, lulus/gagal, tautan issue untuk yang gagal.
5. Keputusan merge bukan di tanganmu — QA memberi bukti, CEO yang menggabungkan.

## 9. Ekspektasi fitur masa depan (BELUM AKTIF — acuan saat fitur rilis)

Gunakan bagian ini hanya setelah CEO mengumumkan fitur terkait sudah rilis. Ringkasan dari dokumen desain terkunci (04, 05, 09 di repo):

- **Peta Perjalanan (non-battle = gaya Apple HIG, bersih & terang):** peta 5 bab (Markas → Gerbang Formasi → Benteng Berkas → Tiga Menara SKD → Arena SKB → Puncak NIP), Tiga Bar Gerbang passing grade TWK/TIU/TKP selalu terlihat, misi harian + streak.
- **Battle (adegan JRPG penuh, BUKAN kartu aplikasi):** arena bergambar, karakter pemain & musuh berhadapan, nameplate HP melayang untuk pemain DAN musuh, setiap soal punya bobot HP (mudah 10 / sedang 20 / sulit 35), jendela perintah klasik (SERANG = pilih jawaban, Skill, Item, Kabur). Menjawab benar = menyerang; salah = musuh menyerang balik dan soal masuk Kamp Perbaikan.
- **Yang TIDAK BOLEH pernah muncul (laporkan sebagai S1 bila terlihat):** petunjuk/pola jawaban tampil tanpa memakai Skill Petunjuk; pratinjau damage yang membocorkan jawaban benar; iklan di tengah battle atau di tengah soal; tombol berbayar yang menjual XP, jawaban, atau keunggulan battle (anti pay-to-win mutlak).
- **Try out:** 110 soal / 100 menit, komposisi TWK 30, TIU 35, TKP 45, ambang kelulusan TWK 65, TIU 80, TKP 166; mode "ujian polos" persis CAT harus selalu tersedia di samping mode battle.
- **Monetisasi 3 jalur:** Gratis (kuota dasar), Jalur Iklan (rewarded saja, hanya di gerbang konten), Premium (sekali bayar per musim, bebas iklan).

## 10. Laporan akhir QA (setiap sesi)

Serahkan ringkasan dalam format ini (komentar di issue/PR terkait atau dokumen hasil):

```markdown
# Laporan QA — <tanggal> — <Lingkungan: Produksi/Preview PR #N>
| Kasus | Hasil (Lulus/Gagal) | Issue |
|---|---|---|
| WEB-01 | Lulus | — |
| WEB-05 | Gagal | #<nomor issue> |
Kesimpulan: <1-2 kalimat: layak/tidak layak rilis + alasan>
```

Selamat menguji. Bila panduannya kurang jelas, tanya lewat issue berlabel `question` — jangan berasumsi.
