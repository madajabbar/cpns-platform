# Laporan Cakupan Data Formasi CPNS 2024

- **Batas**: `data/formasi_2024_seed.json` (8.401 baris) + `data/jurusan_taxonomy.json` (1.135 entri)
- **Tanggal ekstraksi**: 2026-11-10
- **Status**: `verified: false` untuk seluruh baris (belum diverifikasi silang manual)
- **Validasi**: `python3 scripts/validate_formasi_seed.py` → PASS 8.401 baris, semua id valid + unik.

## 1. Cakupan per instansi

| Instansi | Baris | Kuota (sum) | Sumber URL |
|---|---|---|---|
| KLHK | 446 | 1.303 | `https://drive.google.com/file/d/1IHtuvwOQHhI_gMFWzRW1LJkSGyxLP4Dk/view` |
| Kemendikbudristek (Kemendikdasmen) | 6.491 | 12.843 | `https://casn.kemendikdasmen.go.id/unduh?filename=Seleksi%20Penerimaan%20CPNS%20Kemdikbudristek%20TA%202024.pdf` |
| Kejaksaan Agung | 35 | 9.694 | `https://biropeg.kejaksaan.go.id/gambar/shares/pengumuman/pengumuman-cpns-20241724066386.pdf` |
| Kemenkes | 1.429 | 6.721 | `https://casn.kemkes.go.id/Cpns/kebutuhan.html` |
| **Total** | **8.401** | **30.561** | |

Semua baris memiliki `sumber_url` yang merujuk dokumen/portal resmi. Tidak ada baris yang diangkat dari sumber non-resmi.

## 2. Taksonomi jurusan

- **1.135 entri**; tiap entri: `id` (slug stabil), `nama` (kanonik), `jenjang`, `rumpun`, `alias` (variasi penulisan prodi yang sama).
- Didanang **hanya** dari kualifikasi yang benar-benar muncul di data 4 instansi + 13 rumpun prioritas blueprint.
- Sebaran rumpun (jumlah prodi):

| Rumpun | Prodi | | Rumpun | Prodi |
|---|---|---|---|---|
| Teknik | 245 | | Kesehatan | 287 |
| Pertanian/Kehutanan | 101 | | Ekonomi | 71 |
| MIPA/Sains | 51 | | Komputer/Informatika | 75 |
| Pendidikan | 80 | | Sosial/Psikologi | 48 |
| Humaniora/Bahasa | 45 | | Seni | 32 |
| Hukum | 12 | | Statistik | 7 |
| Lainnya | 81 | | | |

Catatan pemetaan:
- Prodi berbeda dalam satu rumpun **tidak digabung** (mis. `teknik-informatika`, `ilmu-komputer`, `sistem-informasi`, `sistem-komputer`, `teknologi-informasi` = entri terpisah).
- Alias hanya untuk variasi penulisan prodi yang sama (mis. `akupuntur`/`akupunktur`).
- 81 prodi `Lainnya` adalah prodi niche yang tidak termasuk 12 rumpun prioritas, tetap dipertahankan sebagai entri agar id taksonomi valid.

## 3. Pemetaan kualifikasi → taksonomi

- **8.401/8.401 baris (100%)** memiliki ≥ 1 `kualifikasi_normalized` valid.
- `sistem-komputer` (Sistem Komputer) kini menjadi **entri kanonik terpisah** (rumpun Komputer/Informatika, jenjang S-1) dan **49 baris** terpetakan padanya (semuanya memuat `REKAYASA SISTEM KOMPUTER` di `kualifikasi_raw`; id `rekayasa-sistem-komputer` tetap dipertahankan di baris yang sama). Sebelumnya 0 baris terpetakan ke `sistem-komputer` karena entri belum ada.
- Token yang **tidak terpetakan** (43 kejadian, 7 pola) — semuanya fragment jenjang tanpa prodi spesifik, bukan program yang terlewat:

| Instansi | Pola | Kejadian |
|---|---|---|
| KLHK | `S-1` (hanya jenjang) | 5 |
| Kemendikbudristek | `SLTA`, `SMK` (kriteria tingkat menengah) | 31 |
| Kejaksaan Agung | `D-IV`, `SLTA` | 4 |
| Kemenkes | `KEGANASAN KEPALA, LEHER…`, `EMERGENSI DAN RAWAT INTENSIF ANAK…` | 3 |

Dua pola Kemenkes adalah sub-spesialisasi medis yang sangat spesifik; sengaja tidak dipaksakan ke entri umum, dikumpulkan di sini.

## 4. Keterbatasan

- **Kemenag — dilewati.** Lampiran pengumuman (382 halaman) berupa hasil pindaian (scanned) tanpa teks tertanam; OCR terlalu berat dan tidak andal. Tidak dimasukkan.
- **BPS, ATR/BPN, PUPR — dilewati.** PDF resmi tersedia dan teksnya dapat diekstrak, tetapi tabel formasi memakai tata letak multi-kolom yang saling bertumpuk; rekonstruksi tabel via pdfplumber tidak andal. Tidak dipaksakan agar tidak mengarang baris.
- **Instansi pusat lain (Kemenag, Kemenkeu, Kemenhub, KKP, Kemenkumham, BPPS, KemenPPPA, BNPT, dst.) belum diproses** pada fase ini; bisa ditambah di fase berikutnya dengan sumber resmi yang andal.
- **`lokasi` kosong untuk seluruh 446 baris KLHK** — pengumuman KLHK tidak memecah lokasi per baris; field disertakan kosong, bukan diisi asumsi.
- **`verified: false` untuk semua baris** — data adalah hasil ekstraksi otomatis dari PDF; belum ada verifikasi silang manual/stakeholder. Disarankan sampling verifikasi sebelum dipakai Matcher v1.
- **Id baris** memakai pola per-instansi yang ada (`KLHK-CPNS2024-L1-231`, `kemenkes-cpns2024-0001`, dst.) — unik global, namun format tidak seragam.

## 5. Metodologi singkat

- Sumber: hanya PDF/portal pengumuman CPNS 2024 resmi instansi/BKN/SSCASN.
- Ekstraksi tabel via pdfplumber; normalisasi kuota ke integer; jenjang diekstrak dari teks kualifikasi.
- Regenerasi taksonomi dari kualifikasi aktual + rumpun prioritas blueprint; pemetaan dengan pencocokan alias/prefix/substring kanonik.
- Validasi skema & id di `scripts/validate_formasi_seed.py`.
