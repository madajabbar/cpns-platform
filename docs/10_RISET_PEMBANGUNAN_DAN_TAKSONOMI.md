# Riset Pembangunan & Taksonomi Materi SKD — MisiNIP

> Dokumen riset internal untuk sistem pembelajaran CPNS gamifikasi JRPG **MisiNIP**.
> Bagian **A** berisi taksonomi topik resmi SKD per subtes (TWK/TIU/TKP) yang bersumber dari regulasi dan situs resmi.
> Bagian **B** berisi prinsip desain gamifikasi berbasis bukti yang ringkas dan dapat dieksekusi.
> Seluruh klaim data diberi tanda **[RESMI]** atau **[ESTIMASI]** beserta sumbernya di bagian terkait. Tidak ada pencampuran.

---

## 1. Ringkasan Eksekutif

MisiNIP meniru mekanisme Seleksi Kompetensi Dasar (SKD) CPNS yang diselenggarakan BKN melalui Computer Assisted Test (CAT) agar latihan yang diberikan akurat secara konten dan royal secara motivasi.

**Fakta kunci SKD (terverifikasi, lihat Bagian A.1):**

- SKD terdiri dari 3 subtes: **TWK (30 soal), TIU (35 soal), TKP (45 soal) = total 110 soal**, dikerjakan dalam **100 menit** dengan CAT BKN. **[RESMI]**
- Skor maksimal per subtes: **TWK 150, TIU 175, TKP 225; kumulatif 550**. **[RESMI]**
- Nilai ambang batas (NAB) peserta umum, KepmenPANRB No. 321/2024: **TWK 65, TIU 80, TKP 166**. **[RESMI]**
- Materi TWK mengacu pada **5 aspek**: Nasionalisme, Integritas, Bela Negara, Pilar Negara, Bahasa Negara. **[RESMI]**
- Materi TIU mengacu pada **3 kelompok kemampuan**: Verbal, Numerik, Figural. **[RESMI]**
- Materi TKP mengacu pada **6 aspek**: Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Teknologi Informasi & Komunikasi, Profesionalisme, Anti-Radikalisme. **[RESMI]**
- Jumlah soal per *subopik* *detail* **tidak dipublikasikan resmi oleh BKN** → seluruh rincian porsi soal di bawah adalah **ESTIMASI internal** (ditandai jelas), digunakan untuk menyeimbangkan konten lantai menara.

**Keputusan desain yang dihasilkan:**

- Setiap *aspek resmi* (dan subopik rincinya) dipetakan ke **satu lantai menara** + **satu jenis musuh battle JRPG** (Bagian A.2–A.4).
- Porsi konten setiap lantai mengikuti bobot soal (estimasi), bukan dibagi rata — agar jam latihan seimbang dengan frekuensi kemunculan soal nyata.
- Mesin gamifikasi memakai prinsip berbasis bukti: *retrieval practice*, *spaced repetition*, *adaptive difficulty*, umpan balik segera, dan keseimbangan tantangan–keterampilan (Bagian B).

---

## 2. Dasar Regulasi & Struktur SKD

### 2.1 Landasan hukum dan sumber resmi **[RESMI]**

| Dokumen / Sumber | Isi kunci | Tautan |
|---|---|---|
| KepmenPANRB No. 651 Tahun 2023 | NAB SKD Pengadaan PNS T.A. 2023 (TWK 65, TIU 80, TKP 166 untuk peserta umum) | https://www.bkn.go.id/regulasi/keputusan-menteri-pan-rb-no-651-tahun-2023/ |
| KepmenPANRB No. 321 Tahun 2024 | NAB SKD T.A. 2024 + kisi-kisi materi TWK/TIU/TKP (regulasi SKD terkini) | https://www.bkn.go.id/regulasi/ |
| PermenPANRB No. 27 Tahun 2021 | Pengadaan PNS; dasar penyelenggaraan SKD & pembobotan | https://peraturan.bpk.go.id/Details/170593/permen-pan-rb-no-27-tahun-2021 |
| Portal SSCASN BKN | pendaftaran & pengumuman resmi, CAT BKN | https://sscasn.bkn.go.id |
| Kisi-kisi resmi (diliput Kompas/Detik/Tempo) | rincian aspek materi TWK/TIU/TKP per KepmenPANRB 321/2024 | https://money.kompas.com/read/2024/10/23/201700726/pahami-ini-kisi-kisi-skd-cpns-2024 |

### 2.2 Struktur, jumlah soal, skor maksimal **[RESMI]**

| Subtes | Jumlah soal | Skor maksimal | Bobot tiap jawaban benar | Keterangan |
|---|---|---|---|---|
| TWK (Tes Wawasan Kebangsaan) | 30 | 150 | 5 poin (salah/tidak menjawab = 0) | mengukur wawasan kebangsaan |
| TIU (Tes Intelegensia Umum) | 35 | 175 | 5 poin (salah/tidak menjawab = 0) | mengukur kemampuan verbal, numerik, figural |
| TKP (Tes Karakteristik Pribadi) | 45 | 225 | skala 1–5 per jawaban | mengukur karakteristik pribadi & perilaku kerja |
| **Total** | **110** | **550** | — | dikerjakan dalam **100 menit** (CAT BKN) |

> Sumber: KepmenPANRB 321/2024; pemberitaan kisi-kisi resmi (Kompas/Detik/Tempo). **[RESMI]**

### 2.3 Nilai ambang batas (NAB) SKD **[RESMI]**

NAB ditetapkan per subtes; peserta umum wajib mencapai ketiganya secara terpisah (total tinggi tidak menutup subtes yang gagal).

| Kategori | TWK | TIU | TKP | Regulasi |
|---|---|---|---|---|
| Peserta umum | 65 | 80 | 166 | KepmenPANRB No. 321/2024 |
| Kumulatif maksimal | 150 | 175 | 225 | KepmenPANRB No. 321/2024 |
| Acuan (2023) | 65 | 80 | 166 | KepmenPANRB No. 651/2023 |

> Catatan: angka NAB peserta kebutuhan khusus (disabilitas, putra/putri Papua, cumlaude, dll.) lebih rendah dan diatur per kategori; MisiNIP memakai ambang peserta umum sebagai target default. **[RESMI]**

---

## 3. Taksonomi Materi SKD per Subtes (Bagian A)

> **Konvensi label:**
> - **[RESMI]** = angka/klaim dari regulasi atau situs resmi (daftar di Bagian 2.1).
> - **[ESTIMASI]** = perkiraan internal MisiNIP (jumlah soal per subopik *detail* tidak dipublikasikan BKN). Digunakan hanya untuk proporsi konten menara, bukan klaim akademik.

Kolom tabel — **"Porsi soal"**: persentase + perkiraan jumlah soal dari total subtes. Kolom **"Lantai Menara"**: usulan nama lantai (konsep gamifikasi). Kolom **"Musuh Battle"**: nama musuh JRPG untuk lantai tsb.

### 3.1 TWK — Tes Wawasan Kebangsaan (30 soal; maks 150) **[RESMI]**

Guna: menilai penguasaan pengetahuan dan kemampuan mengimplementasikan nilai-nilai kebangsaan (aspek resmi: Nasionalisme, Integritas, Bela Negara, Pilar Negara, Bahasa Negara).

| Aspek (RESMI) | Subopik rinci | Porsi soal | Lantai Menara | Musuh Battle |
|---|---|---|---|---|
| **Nasionalisme** | identitas nasional; sejarah perjuangan bangsa; simbol kenegaraan; wawasan nusantara; sikap cinta tanah air dalam kehidupan sehari-hari; isu kebangsaan terkini | **[RESMI]** aspek terdaftar; **[ESTIMASI]** ±20% (~6/30 soal) | **Menara Cinta Tanah Air** | Prajurit Apatis |
| **Integritas** | komitmen & konsistensi; ketulusan; menjaga kepercayaan; anti-korupsi; konsisten antara ucap dan tindak | [ESTIMASI] ±20% (~6/30) | **Menara Keteguhan Hati** | Golem Plagiat |
| **Bela Negara** | 5 nilai dasar bela negara (cinta tanah air, sadar berbangsa & bernegara, yakin akan Pancasila, rela berkorban, kemampuan awal bela negara); ancaman militer & non-militer; peran warga negara | [ESTIMASI] ±20% (~6/30) | **Menara Benteng Pertahanan** | Serdadu Ragu |
| **Pilar Negara** | Pancasila; UUD 1945; NKRI; Bhinneka Tunggal Ika; implementasi empat pilar dalam praktik bernegara | [ESTIMASI] ±25% (~8/30) | **Menara Empat Pilar** | Gargoyle Disintegrasi |
| **Bahasa Negara** | bahasa Indonesia sebagai bahasa persatuan; EYD/PUEBI; kata baku; kalimat efektif; penggunaan bahasa formal dalam konteks kenegaraan | [ESTIMASI] ±15% (~4/30) | **Menara Bahasa Persatuan** | Imp Parafrase |

---

### 3.2 TIU — Tes Intelegensia Umum (35 soal; maks 175) **[RESMI]**

Guna: mengukur kemampuan verbal, numerik, dan figural (penalaran, analisis informasi, penarikan kesimpulan).

**Kemampuan Verbal** **[RESMI]** (total ±30% dari TIU, [ESTIMASI]):

| Subopik | Deskripsi | Porsi | Lantai Menara | Musuh Battle |
|---|---|---|---|---|
| **Analogi** | melihat kesamaan hubungan antara dua konsep/kata | [ESTIMASI] ±10% (~3–4/35) | **Menara Perumpamaan** | Bajak Laut Metafora |
| **Silogisme** | penarikan kesimpulan dari premis-premis logis | [ESTIMASI] ±10% (~3–4/35) | **Menara Logika Deduktif** | Naga Premis Palsu |
| **Analitis** | penalaran/analisis struktur informasi untuk menarik kesimpulan | [ESTIMASI] ±10% (~3–4/35) | **Menara Penalaran Kasus** | Raksasa Kesimpulan |

**Kemampuan Numerik** **[RESMI]** (total ±40% dari TIU, [ESTIMASI]):

| Subopik | Deskripsi | Porsi | Lantai Menara | Musuh Battle |
|---|---|---|---|---|
| **Berhitung** | operasi aritmetika dasar (+, −, ×, ÷, pecahan, persen) | [ESTIMASI] ±10% (~3–4/35) | **Menara Aritmetika** | Djinn Operasi |
| **Deret Angka** | melanjutkan/menemukan pola barisan bilangan | [ESTIMASI] ±10% (~3–4/35) | **Menara Pola Bilangan** | Kobold Deret |
| **Perbandingan Kuantitatif** | membandingkan dua besaran | [ESTIMASI] ±8% (~3/35) | **Menara Timbangan Kuantitatif** | Specter Perbandingan |
| **Soal Cerita** | penerapan konsep matematika pada masalah kontekstual | [ESTIMASI] ±12% (~4–5/35) | **Menara Kisah Numerik** | Troll Cerita |

**Kemampuan Figural** **[RESMI]** (total ±30% dari TIU, [ESTIMASI]):

| Subopik | Deskripsi | Porsi | Lantai Menara | Musuh Battle |
|---|---|---|---|---|
| **Analogi Gambar** | melihat hubungan/pola pada dua set gambar | [ESTIMASI] ±10% (~3–4/35) | **Menara Pantulan Gambar** | Mimik Figural |
| **Ketidaksamaan** | menemukan gambar yang berbeda/ganjil | [ESTIMASI] ±10% (~3–4/35) | **Menara Pencari Anomali** | Doppelgänger Beda |
| **Serial** | melanjutkan deret/urutan gambar | [ESTIMASI] ±10% (~3–4/35) | **Menara Deret Visual** | Gelatik Pola |

---

### 3.3 TKP — Tes Karakteristik Pribadi (45 soal; maks 225) **[RESMI]**

Guna: menilai karakteristik pribadi (perilaku kerja). Pola soal berbasis **situasi realistis** dengan beberapa opsi yang semuanya bisa terlihat positif namun berbeda kualitas. Skor tiap jawaban 1–5.

| Aspek (RESMI) | Subopik rinci | Porsi | Lantai Menara | Musuh Battle |
|---|---|---|---|---|
| **Pelayanan Publik** | orientasi pelayanan; empati; kepuasan masyarakat; penyelesaian keluhan; sopan santun | **[RESMI]** aspek terdaftar; **[ESTIMASI]** ±20% (~9/45) | **Menara Abdi Masyarakat** | Birokrat Dingin |
| **Jejaring Kerja** | kerja sama; kolaborasi lintas unit; membangun relasi; peran tim | [ESTIMASI] ±16% (~7/45) | **Menara Kolaborasi** | Isolator |
| **Sosial Budaya** | menghargai keberagaman; adaptasi budaya; gotong royong; kepekaan sosial | [ESTIMASI] ±16% (~7/45) | **Menara Keberagaman** | Diskriminator |
| **Teknologi Informasi & Komunikasi** | pemanfaatan TIK; literasi digital; keamanan informasi; etika digital | [ESTIMASI] ±14% (~6/45) | **Menara Digital** | Buta Teknologi |
| **Profesionalisme** | komitmen mutu; tanggung jawab; inisiatif; pengembangan diri; integritas profesi | [ESTIMASI] ±18% (~8/45) | **Menara Integritas Profesi** | Gerombolan Malas |
| **Anti-Radikalisme** | toleransi; moderasi beragama & bernegara; menolak paham radikal; menjaga persatuan | [ESTIMASI] ±16% (~7/45) | **Menara Moderasi** | Sarang Intoleransi |

---

### 3.4 Ringkasan porsi estimasi (internal MisiNIP) **[ESTIMASI]**

| Subtes | Total soal | Subopik dgn porsi estimasi terbesar |
|---|---|---|
| TWK | 30 | Pilar Negara (~25%), Nasionalisme/Integritas/Bela Negara (~20% masing-masing), Bahasa Negara (~15%) |
| TIU | 35 | Numerik secara kumulatif (~40%), Verbal (~30%), Figural (~30%) |
| TKP | 45 | Pelayanan Publik (~20%), Profesionalisme (~18%), sosial-budaya/jejaring/anti-radikalisme (~16% masing-masing), TIK (~14%) |

> Semua porsi di atas adalah **ESTIMASI internal** untuk penyeimbang konten; bukan angka resmi BKN.

---

## 4. Prinsip Desain Gamifikasi Berbasis Bukti (Bagian B)

> Prinsip di bawah memakai nama konsep & peneliti kunci yang dikenal publik **tanpa kutipan jurnal palsu**. Bila konsep bersifat umum, disebut "konsep mapan dari literatur pembelajaran".

### 4.1 Prinsip 1 — Retrieval Practice (efek pengujian)

- **Konsep:** mengingat kembali secara aktif meningkatkan retensi lebih kuat daripada membaca ulang pasif. Peneliti kunci: Henry L. Roediger III & Jeffrey D. Karpicke (efek *retrieval practice*/testing).
- **Cara pakai di MisiNIP:**
  - Setiap sesi BUKAN dibuka dengan menampilkan materi, melainkan dengan **quiz recall singkat** sebelumnya-topik.
  - Jawab soal dulu, lihat pembahasan setelahnya (bukan sebaliknya).
  - Fitur "Pertarungan Recall": boss battle hanya bisa menyerang Anda setelah Anda menjawab soal recall benar.

### 4.2 Prinsip 2 — Spaced Repetition (pengulangan soal salah)

- **Konsep:** meninjau ulang dengan interval bertingkat mengalahkan menjejalkan (*cramming*); kurva lupa Ebbinghaus. Peneliti kunci: Hermann Ebbinghaus (kurva lupa); sistem *Leitner box*.
- **Cara pakai di MisiNIP:**
  - **Soal yang salah** otomatis masuk deck ulang dengan interval **1 → 3 → 7 hari** (sistem Leitner).
  - Soal benar 2× berturut-turut naik level deck; soal salah turun ke deck 1.
  - "Kotak Istirahat" di menara: soal yang sedang menunggu jadwal ulang muncul sebagai "perjalanan kembali".

### 4.3 Prinsip 3 — Adaptive Difficulty & Kesulitan Berjenjang

- **Konsep:** kesulitan optimal berada di *zone of proximal development* (Vygotsky); tantangan harus seimbang dengan keterampilan agar berada dalam kondisi *flow* (Csikszentmihalyi).
- **Cara pakai di MisiNIP:**
  - Kesulitan soal naik mengikuti performa peserta (jawaban benar beruntun → soal lebih sulit; salah → turun).
  - Setiap lantai menara punya *tingkat kesulitan* yang terlihat (LV1–LV5) agar pemain tahu progres.

### 4.4 Prinsip 4 — Umpan Balik Segera (Immediate Feedback)

- **Konsep:** umpan balik korektif yang segera meningkatkan belajar & memperbaiki kesalahan. Peneliti kunci: Valerie Shute (kriteria umpan balik efektif).
- **Cara pakai di MisiNIP:**
  - Setelah tiap jawaban, TAMPILKAN segera benar/salah + pembahasan singkat (1–2 kalimat).
  - Jangan menunda umpan balik sampai akhir sesi untuk soal latihan (kecuali mode simulasi penuh timer).

### 4.5 Prinsip 5 — Progress & Mastery (kompetensi)

- **Konsep:** motif internal untuk merasa kompeten (kompetensi) dan otonom mendorong motivasi berkelanjutan — Teori Determinanasi Diri (*Self-Determination Theory*, SDT) oleh Edward Deci & Richard Ryan.
- **Cara pakai di MisiNIP:**
  - Beri **XP** per jawaban benar; naikkan *level* pemain.
  - **Badge** per pencapaian mastery (mis. "Penguasa Pancasila" setelah akurasi Pilar Negara ≥85%).
  - Tampilkan **peta menara & bar progres** lantai yang jelas.

### 4.6 Prinsip 6 — Challenge–Skill Balance (Flow)

- **Konsep:** *flow* tercapai saat tantangan selaras dengan keterampilan (Csikszentmihalyi).
- **Cara pakai di MisiNIP:**
  - Kalibrasi kesulitan agar rata-rata akurasi per lantai berada di rentang **60–80%** (menantang tapi tidak frustrasi).
  - Jika akurasi <40%: beri mode latihan lebih mudah + tutor; jika >90%: buka mode "hard mode" dengan bonus XP.

### 4.7 Prinsip 7 — Interleaving & Variasi (mencegah kebosanan)

- **Konsep:** mencampur tipe soal (bukan blok per topik) meningkatkan transfer & retensi (efek *interleaving*).
- **Cara pakai di MisiNIP:**
  - Mode "Petualangan Bebas": soal dicampur antar-subtes/lantai.
  - Mode "Fokus Menara": hanya satu aspek (untuk latihan terarah per subopik lemah).

### 4.8 Prinsip 8 — Otonomi & Pilihan (SDT: *relatedness/autonomy*)

- **Konsep:** memberi pilihan meningkatkan motivasi intrinsik (SDT, Deci & Ryan).
- **Cara pakai di MisiNIP:**
  - Pemain dapat memilih urutan lantai yang akan ditaklukkan.
  - Ada jalur "cekatan" (path cepat, tanpa lore) dan "cerita" (path naratif) — tetap menempuh konten yang sama.

### 4.9 Catatan integritas saintifik

- Dokumen ini **tidak mencantumkan kutipan jurnal palsu**. Peneliti/konsep disebut hanya sebagai referensi umum yang dikenal publik.
- Semua angka kuantitatif soal **resmi** berasal dari regulasi KemenPANRB/BKN (Bagian 2.1).

---

## 5. Ringkasan Sumber & Tanda Klaim

**[RESMI]** — angka & klaim regulasi/situs resmi:
1. KepmenPANRB No. 651 Tahun 2023 (NAB 2023).
2. KepmenPANRB No. 321 Tahun 2024 (NAB 2024 + kisi-kisi materi SKD).
3. PermenPANRB No. 27 Tahun 2021 (dasar pengadaan PNS & SKD).
4. Portal SSCASN BKN (sscasn.bkn.go.id) — penyelenggaraan CAT.
5. Pemberitaan kisi-kisi resmi (Kompas, Detik, Tempo) yang mengutip isi KepmenPANRB 321/2024.

**[ESTIMASI]** — hanya angka porsi soal per subopik detail (tidak dipublikasikan BKN); dipakai untuk penyeimbang konten menara MisiNIP.

---

*Dokumen riset — MisiNIP. Revisi: rujuk kembali KepmenPANRB terbaru tiap siklus pengadaan CPNS (regulasi dapat berubah per tahun anggaran).*
