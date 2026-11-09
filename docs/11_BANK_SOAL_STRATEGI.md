# 11. Strategi Sumber Soal Legal dan Bank Soal Awal

> Dokumen ini membahas strategi pengadaan butir soal yang **legal dan berkelanjutan** untuk produk komersial (platform tryout/drill CPNS). Dokumen ini juga menjelaskan rencana bertahap untuk mencapai **110 soal tryout + 300 soal drill dalam 14 hari**, beserta estimasi biaya, waktu, risiko, dan mitigasinya.

---

## 1. Prinsip Dasar: Jangan Menyalin, Tulis Original

Produk ini adalah produk komersial, sehingga **menyalin soal dari CAT BKN, buku bimbel, atau situs web adalah pelanggaran hak cipta dan berisiko hukum** (UU 28/2014 tentang Hak Cipta). Kebijakan kami:

- **DILARANG** menyalin soal dari: CAT BKN, buku bimbel, arsip soal ujian, atau situs bank soal.
- Soal dari web **hanya boleh dijadikan referensi gaya penulisan dan tingkat kesulitan**, bukan konten. Setiap butir harus ditulis ulang sebagai karya original.
- Setiap tim penyusun soal menandatangani **deklarasi keaslian (originality declaration)**.

### Referensi gaya & tingkat kesulitan (diperbolehkan sebagai benchmark, bukan sumber konten)
- **Jadiasn.id** – "Harga Tryout CPNS Paling Worth It": Tryout berbayar umumnya **Rp50.000–Rp150.000 per paket** (acuan penetapan harga produk, bukan bahan soal).
- **TemanASN** (temanasn.com) – struktur paket (9 paket Tryout SKD HOTS, add-on tryout plus): acuan struktur penawaran produk.
- **Akazed** (akazed.com) – model tryout online gratis: acuan format pengalaman pengguna.
- **Panduan Penulisan Soal Pilihan Ganda** (academia.edu): kaidah penulisan butir soal pilihan ganda.
- **E-ujian.id** – "Analisis Butir Soal": alur analisis butir soal (pembuatan → pengujian → analisis → perbaikan → bank soal).
- **SBM 2019 / 123dok** – honorarium telaah soal ± **Rp20.000/butir** (acuan pasar honor).

---

## 2. Strategi Sumber Soal Legal

### 2a. Menulis Original via Guru / Freelancer (Jalur Utama Jangka Pendek)

Menugaskan penulisan soal kepada pakar materi (guru mata pelajaran, akademisi, PNS pensiunan) atau freelancer.

**Riset harga pasar per soal (Indonesia):**
- Honor telaah/penyusunan butir soal dalam kegiatan resmi (SBM 2019) tercatat sekitar **Rp20.000/butir** untuk telaah bahasa.
- Tarif freelancer konten/pendidikan umumnya **Rp150.000–Rp500.000 per sesi/proyek**; tarif per jam bervariasi (Glints, KarirPintar).
- Tarif realistis untuk **penulisan + pembahasan + validasi** soal SKD oleh pakar materi: **Rp25.000–Rp50.000 per butir** (TWK/TIU), dan **Rp30.000–Rp60.000 per butir** untuk TKP (membutuhkan penilaian skor 1–5).

**Keunggulan:** kualitas tinggi, orisinalitas terjamin, legal.
**Tantangan:** mahal, lambat, perlu manajemen kontraktor.

### 2b. Lisensi dari Penerbit / Platform Bimbel (Jalur Percepatan)

Membeli hak pakai (lisensi) bank soal dari penerbit atau platform bimbel.

**Model lisensi yang umum di pasar:**
- **Perpetual (sekali beli)**: hak pakai selamanya, harga lebih tinggi.
- **Berlangganan tahunan (subscription)**: akses ke bank soal selama masa kontrak; biasanya per kursi/pengguna atau per paket.
- **Per-jumlah-butir**: dibayar per butir soal yang dipakai (mirip royalti).
- **Revenue share**: bagi hasil dari pendapatan yang dibangkitkan soal.

**Perkiraan biaya:**
- Konten bimbel siap pakai (paket soal + pembahasan) sering dihargai Rp1 jt–Rp10 jt per paket, tergantung volume dan eksklusivitas.
- Licensi bank soal per ribuan butir dapat berkisar puluhan juta rupiah per tahun.

**Keunggulan:** cepat, volume besar, langsung bisa diluncurkan.
**Tantangan:** mahal; perlu uji tuntas (due diligence) kepemilikan hak cipta; kualitas bervariasi.

### 2c. Produksi Internal Berbantuan AI + Kurasi Manusia (Jalur Skalabel)

Memanfaatkan AI (LLM) untuk menghasilkan draf soal, lalu **dikurasi manusia** untuk menjamin kualitas, akurasi fakta, dan orisinalitas.

**Alur QA (Quality Assurance):**

```
1. Draf AI ──> 2. Review Pakar Materi ──> 3. Uji (tryout kecil) ──> 4. Validasi ──> Masuk Bank Soal
```

Rincian:
1. **Draf AI**: AI menghasilkan draf soal + opsi + pembahasan berdasarkan kisi-kisi topik dan tingkat kesulitan.
2. **Review pakar materi**: pakar memeriksa kebenaran fakta (TWK), kebenaran hitungan/logika (TIU), dan kejelasan jawaban terbaik (TKP). Perbaiki, buang yang ambigu.
3. **Uji**: uji coba butir pada kelompok kecil (beta) untuk mengukur tingkat kesulitan empiris dan uji daya beda.
4. **Validasi**: cek silang kunci jawaban; hanya butir yang lolos semua tahap yang masuk bank soal final.

**Keunggulan:** biaya rendah, cepat, skalabel.
**Tantangan:** perlu biaya kurasi manusia (pakar) — ini tetap tidak bisa dihilangkan.

---

## 3. Rekomendasi Jalur Menuju 110 Soal Tryout + 300 Soal Drill dalam 14 Hari

Target: **110 soal tryout** (porsi SKD: 30 TWK + 35 TIU + 45 TKP) + **300 soal drill** (100 TWK + 100 TIU + 100 TKP) = **410 soal** dalam 14 hari.

| Hari | Volume | Sumber | Aktivitas |
|------|--------|--------|-----------|
| 1–2 | 60 so | AI + kurasi internal | Draf AI (TWK/TIU) + review pakar, 30 soal/hari |
| 3–4 | 80 so | AI + kurasi + freelancer | Lanjutkan + serahkan 40 soal ke freelancer |
| 5–7 | 120 soal | Freelancer + AI | Freelancer tulis 60, AI+kurasi 60 |
| 8–10 | 90 soal | Freelancer + lisensi (opsional) | Freelancer 50, sisanya dari lisensi/repo internal |
| 11–12 | 60 soal | Kurasi final + perbaikan | Validasi, uji coba kecil, buang butir lemah |
| 13–14 | 0 (finalisasi) | QA/validasi | Penggabungan, verifikasi kunci, penyusunan paket |

Catatan: angka ini asumsi progresif; jadwal aktual disesuaikan dengan kecepatan tim.

**Estimasi biaya total (asumsi sebagian besar via AI + kurasi):**
- Biaya AI (token drafting): sangat kecil, ±Rp200.000–Rp500.000.
- Honor pakar materi / freelancer (kurasi + penulisan): 410 soal × ±Rp30.000 = **±Rp12,3 juta** (rentang Rp10–15 jt).
- Uji coba & verifikasi: Rp1–2 jt.
- **Total estimasi: ±Rp13–17 juta.**

**Estimasi waktu total:** 14 hari kerja (2 minggu), dengan paralelisasi antara AI, freelancer, dan tim kurasi.

**Risiko & mitigasi:**

| Risiko | Mitigasi |
|--------|----------|
| Fakta TWK salah / hitungan TIU salah | Verifikasi ganda (pakar + cek silang); revisi kunci |
| Soal ambigu / jawaban TKP diperdebatkan | Uji coba beta; skor 1–5 di-review pakar etika pelayanan publik |
| Penundaan freelancer | Kontrak dengan tenggat; buffer 2 hari |
| AI menghasilkan teks mirip sumber | Alat plagiarisme + deklarasi aslian |
| Kualitas tidak merata | Standardisasi template butir + review berlapis |

---

## 4. Status Bank Soal Awal

Dokumen ini disertai bank soal awal `soal/seed_questions_v1.json` berisi **30 soal original** (10 TWK, 10 TIU, 10 TKP) sebagai fondasi. Soal-soal ini ditulis original, tidak menyalin dari sumber manapun, dan mengikuti kaidah skor standar SKD:

- **TWK & TIU**: 4 opsi pengecoh (skor 0), 1 opsi benar (skor 5).
- **TKP**: 5 opsi dengan skor 1–5; opsi dengan skor 5 adalah perilaku terbaik.

Jalur selanjutnya: tingkatkan volume via kombinasi jalur 2a/2b/2c menuju target 410 soal.
