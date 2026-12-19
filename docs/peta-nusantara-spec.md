# Spesifikasi Desain — Peta Nusantara Hidup

Sumber: HANDOFF SPESIFIKASI DESAIN — Peta Nusantara Hidup (IOFI-20261219-01), oleh Iofi, 19 Des 2026 00.32 WIB. Status: SELESAI — MENUNGGU AUDIT MOONA. Arah terpilih boss Mada.
 Acuan wajib untuk seluruh irisan redesign. Disimpan apa adanya.

---

## HANDOFF SPESIFIKASI DESAIN — Peta Nusantara Hidup (IOFI-20261219-01)

Diperbarui oleh Iofi — 19 Des 2026, 00.32 WIB

Status: SELESAI - MENUNGGU AUDIT MOONA. Handoff ini ditulis dari source mockup Space Mockup Redesign Journey of Vidya (slug: mockup-redesign-journey-of-vidya) arah terpilih boss Mada Peta Nusantara Hidup, supaya Zeta bisa mengimplementasikan ke produksi dengan setia tanpa membuka Space. Mockup tidak menyentuh produksi; implementasi produksi bukan bagian tugas ini. Mama Moona audit ya 😝

Karakter arah: papirus modern yang hangat — terracotta, teal, mustard, rute perjalanan putus-putus, stempel tinta miring, serif display. Pejuang CPNS & UTBK yang ingin rasa perjalanan dan identitas Nusantara yang sopan: dewasa, tapi tetap playful. Risiko yang dijaga: motif/tekstur tidak boleh terasa kuno atau ramai; ilustrasi peta harus konsisten di semua layar.

### 1. Token desain persis

Warna (CSS custom properties tema peta):

- `--bg` #efe0c3 (latar papirus), `--panel` #fff8e9 (kartu), `--panel2` #f7ead0 (panel sekunder/input/bubble)
- `--ink` #33241a (teks utama), `--muted` #7a5f49 (teks sekunder)
- `--a` #c2502e terracotta (aksen utama/CTA/bos), `--b` #14665f teal (aksen kedua/sukses/HP pemain), `--c` #d9a441 mustard (aksen ketiga/badge/bar XP)
- `--line` #d8bd8d (garis tepi), `--on-a` #fff8e9 (teks di atas terracotta), titik tekstur rgba(146,102,52,.15)
- Warna pendukung tetap: teks gelap di atas mustard #2b2118; stempel mustard gelap di profil #a9761c.

Tipografi:

- Display: Fraunces serif, bobot 600 & 900 (+ italic 600), line-height 1.02. Judul hero clamp(2.4rem, 6vw, 4.3rem), kata aksen italic terracotta; tagline Fraunces clamp(1.15rem, 2.6vw, 1.5rem); judul seksi clamp(1.9rem, 4.5vw, 3rem); judul kartu dunia 1.55rem; angka statistik 1.7rem terracotta; level profil 1.7rem; judul detail peta 1.6rem; angka kecocokan formasi 1.5rem teal; angka damage 2.1rem Fraunces 900.
- Body/UI: Plus Jakarta Sans 400/600/700/800. Lead line-height 1.6 warna muted; tombol 800 .95rem; badge 800 .78rem; chip 700 .86rem; teks kartu .92rem/1.55; catatan .88rem/1.6.
- Tulis tangan Kak Nara: Caveat 700, 1.25rem, warna teal (kelas .hand).

Bentuk & bayangan:

- Radius kartu `--radius` 20px; tombol & chip & input pill 999px; bubble Kak Nara 14px; plat petarung battle 14px; ikon dunia 16px.
- Border `--bw` 1.5px solid `--line`; kartu dunia, frame hero-art, dan papan peta memakai border dashed (ciri rute/stempel).
- Bayangan kartu: 0 10px 24px rgba(90,55,20,.16).
- Tombol primer: latar terracotta, teks #fff8e9, border dashed rgba(255,248,233,.7) + outline 2px terracotta (efek jahitan/stempel); padding 12px 22px. Tombol sekunder: latar panel2, teks ink. Tinggi sentuh minimum 40px.
- Badge stempel: transparan, border 2px dashed terracotta, teks terracotta uppercase letter-spacing .08em, rotate(-4deg). Badge biasa: latar mustard, teks #2b2118, pill.
- Kontainer max-width 1120px, padding 16px 14px 56px. Breakpoint mobile 760px.

Tekstur & motif papirus-stempel-rute:

- Latar body: radial-gradient titik rgba(146,102,52,.15) 1.3px, ukuran 22px; ditambah garis serat papirus repeating-linear-gradient 0deg rgba(146,102,52,.045) 1px/7px dan 90deg rgba(146,102,52,.03) 1px/11px.
- Kartu: titik halus radial-gradient rgba(146,102,52,.055) 1px, ukuran 9px. Papan peta: titik rgba(146,102,52,.09), ukuran 10px.
- Pita motif geometris (.motif-band): tinggi 9px, radius 99px, opacity .5, repeating-linear-gradient 45deg pola terracotta/teal/mustard selang 7px.
- Rute peta: garis putus-putus berkelok menghubungkan simpul; simpul selesai berstempel LULUS miring 10deg (border 1.8px terracotta, .52rem 900 uppercase, latar rgba(255,248,233,.88)).
- Stempel koleksi profil: border 3px currentColor + cincin dalam 1.8px dashed, rotate bervariasi (default -3deg), tekstur titik 7px; varian bulat radius 50%. Warna bergilir terracotta/teal/mustard gelap #a9761c; terkunci: muted, opacity .46, border dashed, grayscale .55.
- Stempel kemenangan battle: lingkaran 192px (152px mobile), border 5px terracotta + cincin dashed 2.5px, rotate akhir -9deg, animasi slam .6s cubic-bezier(.2,1.6,.35,1) dari scale 2.6.
- Animasi masuk layar: fade .3s (opacity + translateY 6px). Semua animasi menghormati prefers-reduced-motion.

### 2. Per layar: layout, komponen, copy persis, perilaku

Copy di bawah persis seperti mockup. Angka contoh (progres, XP, hasil formasi contoh) adalah ilustrasi mockup — di produksi ambil dari data asli, jangan hardcode.

#### Landing

- Layout: kartu hero grid 2 kolom (1.05fr/.95fr, gap 22px, padding 34px 30px); mobile 1 kolom padding 24px 20px. Kiri teks, kanan ilustrasi peta dalam frame dashed radius 20px latar panel2.
- Badge stempel: "Gratis Semuanya". Judul: "The Journey of Vidya" (kata "Vidya" italic terracotta). Tagline: "Semua Ilmu, Satu Petualangan."
- Lead: "Belajar CPNS dan UTBK-SNBT sambil berpetualang: tiap soal adalah satu giliran serangan, tiap try out adalah bos multi-fase yang harus kamu taklukkan. Ditemani Kak Nara di sepanjang jalan."
- CTA: primer "Mulai Petualangan →", sekunder "Lihat Peta Perjalanan", sekunder "Cari Formasi 2026", lalu teks kecil "— semuanya terbuka. Tinggal main & belajar!"
- Banner gratis: latar teal, teks #fff8e9, radius 20px: "GRATIS SEMUANYA" (Fraunces 1.35rem) + "Semua dunia, semua soal, semua try out — terbuka untuk semua petualang. Login hanya untuk menyimpan progres permainanmu."
- Tiga kartu statistik: "28.683 — Formasi CPNS 2026 resmi SSCASN, bisa dicari & dicocokkan dengan jurusanmu"; "2 Dunia — CPNS dan UTBK-SNBT sudah live, dua dunia lagi menyusul"; "1 Soal — = 1 giliran serangan. Try out = bos multi-fase".
- Kartu Kak Nara: avatar lingkaran 64px + bubble panel2: Kak Nara: "Halo, Petualang! Aku yang akan menemanimu. Kita mulai dari memilih dunia, lalu berburu formasi yang cocok dengan jurusanmu. Siap?"

#### Pilih Duniamu

- Kepala seksi: badge "Langkah 1", judul "Pilih Duniamu", lead "Dua dunia sudah terbuka dan gratis semuanya. Dua lagi sedang disiapkan Kak Nara — ditandai Segera Hadir."
- Grid 2 kolom kartu dunia border dashed (mobile 1 kolom), ikon 64px radius 16px latar panel2, judul Fraunces 1.55rem:
  - "Dunia CPNS" — "Taklukkan SKD & SKB, lalu buru formasimu dari 28.683 formasi resmi SSCASN 2026 dengan matcher jurusan." Badge mustard "Live · Gratis", tautan "Masuk dunia ini →".
  - "Dunia UTBK-SNBT" — "Petualangan tes skolastik & literasi menuju kampus impian, dengan try out bos di tiap babaknya." Badge "Live · Gratis", "Masuk dunia ini →".
  - "Dunia PPPK" — "Jalur pengabdian untuk guru & tenaga profesional. Gerbangnya sedang dibangun." Badge "Segera Hadir", kartu opacity .75.
  - "Tes Bahasa Inggris" — "Asah listening, reading, dan grammar sambil menjelajah negeri seberang." Badge "Segera Hadir", opacity .75.
- Perilaku: ketuk kartu memberi outline 3px terracotta (selected) dan catatan di bawah berubah: CPNS → "Dunia CPNS dipilih — membawamu ke pencarian formasi 2026…" lalu pindah layar setelah 650ms; UTBK-SNBT → "Dunia UTBK-SNBT dipilih — membawamu ke pintu battle…" lalu ke battle; Segera Hadir → "Dunia {nama} masih Segera Hadir — gerbangnya sedang dibangun Kak Nara. Dua dunia live tetap gratis semuanya." Catatan awal: "Ketuk kartu dunia untuk memilih. Dunia yang live langsung membawamu ke pencarian formasi atau battle."

#### Peta Perjalanan (layar khas arah terpilih, antar-bab)

- Kepala: badge "Dunia CPNS · Rute SKD", judul "Peta Perjalanan", lead "Rute belajarmu tergambar seperti peta Nusantara: tiap wilayah adalah satu bab, tiap pos yang selesai tercap stempel, dan di ujung rute menanti gerbang bos try out multi-fase. Ketuk simpul mana pun untuk melihat isi babnya."
- Bar Kak Nara pemandu peta (avatar + bubble) yang teksnya berganti per simpul terpilih; default simpul aktif: Kak Nara, pemandu petamu: "Kamu sedang di Pegunungan Logika (Wilayah TIU) — simpul yang berdenyut itu. Selesaikan bab ini, lalu kita menyeberang ke Pasar Karakter (TKP) sebelum menghadapi Gerbang Bos Try Out."
- Layout grid 1.65fr/.95fr: kiri papan peta papirus aspect-ratio 800/520 (mobile 4/3.55) border dashed; kanan kartu detail bab. Mobile bertumpuk 1 kolom.
- Tujuh simpul di rute berkelok putus-putus, masing-masing titik lingkaran 48px (aktif 56px, bos 66px radius 18px) + label pill .68rem 800 + tag status .56rem 900 uppercase:
  1. Pelabuhan Awal — Selesai, stempel LULUS (titik teal penuh)
  2. Hutan Wawasan · TWK — Selesai, stempel LULUS
  3. Pegunungan Logika · TIU — "Kamu di sini", titik terracotta berdenyut (cincin ping 1.7s), label terracotta
  4. Pasar Karakter · TKP — "Berikutnya", border dashed mustard
  5. Jembatan SKD — "Terkunci", muted
  6. Gerbang Bos Try Out — "Bos Multi-Fase", titik ink radius 18px ikon mustard
  7. Kota Formasi Impian — "Tujuan Akhir"
- Simpul terpilih: outline 3px mustard offset 3px; fokus keyboard outline 3px terracotta.
- Kartu detail: badge tag bab, judul Fraunces 1.6rem, deskripsi, daftar materi dengan penanda berlian mustard border terracotta (rotate 45deg), bar progres (mustard), chip meta (pill panel2), CTA primer, teks kecil "semua bab terbuka gratis, tanpa gerbang berbayar". Khusus simpul bos: baris fase "Fase bos: 1 dari 3 terbuka" dengan 3 pip (26x9px, terisi terracotta).
- Isi detail per simpul (tag, judul, deskripsi, materi, progres contoh, meta, CTA, petunjuk Kak Nara) persis seperti data NODES di mockup — contoh simpul aktif: tag "Wilayah TIU · Bab Aktif", judul "Pegunungan Logika", deskripsi "Medan terjal buat otakmu: pola bilangan, analogi, dan hitung cepat. Kamu sudah melewati separuh tanjakan — dua pos lagi menuju puncak.", materi "Deret & pola bilangan / Analogi, silogisme & logika verbal / Aritmetika cepat & perbandingan", progres 60%, meta "18 dari 30 soal", "Kombo ×10 tercapai", "+120 XP per bos", CTA "Lanjut Battle TIU →" ke battle. Simpul lain mengikuti pola yang sama (Pelabuhan Awal 100% "+80 XP"; Hutan Wawasan 100% "+240 XP"; Pasar Karakter 0% "Terbuka setelah TIU"; Jembatan SKD terkunci "3 paket simulasi"; Gerbang Bos Try Out 33% "+500 XP bila tumbang"; Kota Formasi Impian CTA "Berburu Formasi 2026 →" ke pencarian formasi).
- Legenda di bawah papan: "Selesai, berstempel LULUS · Bab aktif (berdenyut) · Bab berikutnya · Masih terkunci · Gerbang bos try out multi-fase" dengan titik contoh berwarna sama seperti simpul.

#### Pencarian formasi 2026

- Kepala: badge "Fitur Unggulan · Publik, Tanpa Login", judul "Berburu Formasi 2026", lead "Ada 28.683 formasi CPNS 2026 resmi SSCASN. Ketik atau pilih jurusanmu — matcher akan menunjukkan formasi yang cocok, kuota, dan instansinya."
- Kotak cari: input pill min-height 52px latar panel2 + tombol primer "Cari Formasi"; chip jurusan pill: "Semua Jurusan", "Hukum", "Akuntansi", "Teknik Informatika", "Kesehatan Masyarakat", "Pendidikan Guru". Chip aktif latar terracotta teks #fff8e9.
- Kartu hasil: grid teks + kolom kecocokan; judul formasi 1.02rem, sub "{instansi} · Penempatan {lokasi} · Jurusan {jurusan}", chip "Kuota contoh: {n} formasi", kanan angka Fraunces 1.5rem teal "{match}%" + label "KECOCOKAN" .72rem uppercase. Mobile: kecocokan pindah sebaris di bawah.
- Perilaku mockup: "Semua Jurusan" menampilkan 4 hasil pertama; chip memfilter per jurusan; pencarian teks mencocokkan jurusan/formasi/instansi (Enter atau tombol); kosong menampilkan kartu "Belum ada contoh formasi untuk "{q}" di mockup ini. Coba pilih salah satu jurusan di atas — di produk asli, matcher mencari ke seluruh 28.683 formasi resmi."
- Catatan wajib di mockup (di produksi sesuaikan dengan data asli): "Hasil di atas adalah contoh hasil mockup untuk menunjukkan tampilan & alurnya — nama formasi, kuota, dan instansi bersifat ilustrasi, bukan data resmi. Di produk asli, hasil diambil dari data 28.683 formasi resmi SSCASN." Nama/kuota contoh di mockup JANGAN dibawa ke produksi.

#### Battle (detail 3D di bagian 3)

- Kepala: badge "Battle 3D Turn-Based · 1 Soal = 1 Giliran", judul "Pintu Battle: Penjaga Gerbang SKD", lead "Arena 3D sungguhan — jawab soal untuk menyerang. Jawaban benar membuat petualangmu menebas bos dan menaikkan kombo; jawaban salah membuat bos menyerang balik. Try out nanti adalah bos multi-fase yang jauh lebih besar. Di arah Peta Nusantara, arenanya bisa kamu ganti-ganti di bawah ini."
- Pemilih variasi arena (hanya arah ini): label "VARIASI ARENA · PETA NUSANTARA", tiga pill dengan swatch warna: "Gerbang Candi", "Pelabuhan Rempah", "Pegunungan Teal"; aktif latar teal teks #fff8e9. Mengganti arena membangun ulang adegan 3D dan mengganti petunjuk Kak Nara.
- Bar petunjuk Kak Nara: avatar 38px + teks; default "Kak Nara: Arena Gerbang Candi, di kaki Pegunungan Logika. Jawab benar untuk menyerang Penjaga Gerbang — jaga kombomu, seranganmu makin dahsyat!"
- Panggung 3D tinggi 440px (mobile 380px) radius 20px; HUD atas: plat pemain kiri "Kamu · Lv.12" + bar HP teal + label "HP 100/100", lencana VS lingkaran 54px terracotta Fraunces di tengah, plat bos kanan "Penjaga Gerbang SKD" + bar HP terracotta + "HP Bos 100/100". Bar HP tinggi 15px pill, transisi lebar .5s.
- Pil kombo di bawah tengah panggung: awal "Kombo ×0 — jawab benar untuk mulai menyerang!"; petunjuk "Seret arena untuk mengintip sudut lain" kanan bawah (disembunyikan di mobile).
- Kartu soal menimpa panggung (margin-top -58px, mobile -46px): badge tag soal + teks "seranganmu: jawaban yang benar", soal 1.12rem/1.55, grid jawaban 2 kolom (mobile 1 kolom): tombol panel2 radius 20px, huruf kunci A–D lingkaran 28px terracotta. Jawaban benar terpilih/kunci jadi latar teal teks #fff8e9; pilihan salah latar terracotta opacity .85; semua tombol nonaktif setelah menjawab.
- Umpan balik Kak Nara (avatar + bubble) + tombol "Serangan Berikutnya →"; di soal terakhir tombol "Main Lagi" dan bila bos tumbang juga "Lihat Stempel di Profil".
- Alur mockup 3 soal contoh (TIU pola bilangan, TWK sila kedua, TIU persen) dengan teks benar/salah Kak Nara per soal — di produksi soal dari bank soal asli, pola umpan baliknya sama: jelaskan jawaban benar, nada menyemangati, sebut kombo/serangan balik.

#### Profil & progres

- Kepala: badge "Profil Petualang", judul "Jejak Perjalananmu", lead "Login hanya untuk menyimpan progres ini — landing dan pencarian formasi tetap publik untuk semua orang."
- Grid .9fr/1.1fr (mobile 1 kolom). Kartu kiri: avatar lingkaran 104px, "Petualang Vidya", "Level 12 · Gelar: Pemburu Formasi" (Fraunces 1.7rem), bar XP mustard "XP menuju Level 13 — 1.240 / 1.600 XP", streak 7 lingkaran hari S S R K J S M (aktif latar terracotta) + "Streak belajar 7 hari beruntun", badge gelar "Pemburu Formasi", "Kombo ×10", "Streak 7 Hari".
- Kartu kanan "Progres per Dunia": bar teal "Dunia CPNS — Bab SKD 68%", bar terracotta "Dunia UTBK-SNBT — Literasi 42%", bar mustard "Try Out Bos Terakhir — Fase 2 dari 3"; bubble Kak Nara: "Sedikit lagi naik level! Selesaikan satu battle lagi hari ini, streak-mu aman dan bos fase terakhir menunggumu." CTA: "Lanjut Battle →", "Lihat Peta Perjalanan", "Lihat Formasiku".
- Koleksi Stempel Perjalanan: pemisah dashed, judul Fraunces 1.5rem, lead "Setiap bab yang selesai, streak yang terjaga, dan bos yang tumbang tercap jadi stempel tinta di paspor petualanganmu. Yang masih pudar berarti belum tercap — rute berikutnya menunggumu di peta." Grid stempel 4 kolom (mobile 2), 8 stempel miring bergilir warna: "Lulus Wilayah TWK — Bab selesai · tercap", "Streak 7 Hari — Api belajar menyala", "Pemburu Formasi — Formasi pertama disimpan", "Kombo ×10 — Sepuluh serangan beruntun", "Bos Gerbang SKD Tumbang — Belum tercap · menanti di battle" (tercap animasi pop .7s + catatan jadi "Baru tercap · +120 XP" setelah bos tumbang di battle), "Lulus Wilayah TIU — Belum tercap · bab aktif", "Penjelajah TKP — Belum tercap · bab berikutnya", "Penakluk Try Out Multi-Fase — Belum tercap · bos terakhir".

### 3. Battle 3D (Three.js)

Komposisi & render:

- Three.js lokal (tanpa CDN di mockup; di produksi ikuti stack Zeta), WebGLRenderer antialias, pixelRatio min(devicePixelRatio, 1.8), shadowMap PCF, outputColorSpace sRGB, toneMapping ACESFilmic exposure 1.08. Material MeshStandardMaterial flatShading, roughness ~.75, metalness .02. Tanpa aset eksternal: semua geometri primitif (box/cylinder/sphere 14x11/cone/octahedron/dodecahedron).
- Kamera PerspectiveCamera fov 46 (aspect <1.5: fov 48 posisi (0,2.9,9.2); aspect <0.95: fov 52 posisi (0,3.1,10.6); normal (0,2.7,8.2)), target (0,1.25,0), near .1 far 80. Fog warna langit 13–30. Cahaya: hemisphere (langit #fff2d0, tanah #b98a52, 1.0), matahari directional #ffe6b8 2.1 dari (5,9,6) shadow map 1024 kamera ±8, fill putih .35 dari (-6,4,7).
- Arena: tanah lingkaran radius 16 warna groundFar y=-.16; cakram arena silinder radius atas 4.15/bawah 4.45 tinggi .34 warna arena; cincin torus radius 3.72 & 2.5 warna ring; 12 ornamen berlian lantai radius 3.1 bergilir mustard/ring.
- Petualang di (-2.15,.15,.35) skala 1.14 rotasi y .62; bos golem di (2.15,.15,-.15) rotasi y -.55. Idle: petualang melayang sin 2.1Hz amplitudo .045 + ayunan lengan; bos bernapas sin 1.5Hz, kristal inti berputar dan melayang.

Palet 3D arah ini: langit/kabut #f3dfae, tanah jauh #e6cf9c, arena #eccf92, ring #c2502e; petualang badan teal #14665f, aksen mustard #d9a441, trim terracotta #c2502e, kulit #f2c49b, rambut #3a2a20, celana #33241a, bilah pedang #f6ead2; bos badan batu #857463, gelap #6b5d4f, aksen terracotta, kristal mustard #d9a441 emissive.

Figur petualang (low-poly, tinggi ±2.3): kaki silinder celana + sepatu terracotta; torso silinder meruncing teal, sabuk mustard, ransel mustard + kantong terracotta, syal torus mustard + ekor syal; kepala bola kulit, rambut cokelat + sanggul + pin terracotta, mata titik gelap; lengan pivot bahu; pedang cahaya ilmu di tangan kanan: bilah box #f6ead2 metalness .55, ujung cone, guard mustard, gagang cokelat #5a3d24, kristal octahedron mustard di pommel.

Figur bos Penjaga Gerbang (golem batu, tinggi ±3.4): kaki batu gelap + telapak box; torso silinder besar #857463, pelat dada gelap + kristal inti octahedron mustard emissive .45 skala y 1.5; bahu dodecahedron + duri cone terracotta; lengan besar + kepalan dodecahedron; kepala box, mahkota batu, tanduk cone terracotta, mata bola mustard emissive .9, mulut gelap + 3 gigi cone krem.

Tiga variasi arena (props di belakang, tidak menghalangi figur):

- Gerbang Candi (default): matahari mustard bersinar 14 jari-jari di (4.6,4.4,-6.5); 4 pegunungan cone teal berlapis berujung krem; gerbang candi dua menara bertingkat 4 lapis bergilir mustard/terracotta di x=±3.4 z=-3.6 + balok penghubung terracotta + kristal octahedron; 4 ornamen berlian melayang; 2 tiang bendera rute (teal/terracotta) berkibar; semak bola teal.
- Pelabuhan Rempah: langit #f7dcb0, tanah jauh laut teal #17776a, arena pasir #e9d09b, matahari #e8a33d; cincin buih ombak krem; dermaga kayu cokelat; 2 perahu layar (lambung #7a4a28, layar krem, peti) berayun; mercusuar belang krem/terracotta; peti & karung rempah + tong; pohon kelapa; burung camar melayang.
- Pegunungan Teal: langit #ece7c2, tanah jauh #2c6e5f, arena #e3cd96, ring mustard; 4 gunung teal berlapis (#0f4f4a–#2a8577) berujung krem; air terjun #bfe3dd + buih; sawah terasering bertingkat mustard/teal; hutan pinus cone; kabut bola putih transparan melayang; tiang bendera; batu dodecahedron; burung kecil.

Animasi & urutan turn (1 soal = 1 giliran):

- Jawaban benar: kombo +1, HP bos -34. Petualang dash 1.05s (maju 1.85, melompat .42) sambil mengangkat lalu menebas pedang (angkat 0–.34s, tebas .34–.56s, pulih setelah .75s), total 1.25s. Dampak di t=.5s: burst 48 partikel (mustard/krem/putih/terracotta, kecepatan 3.6, ukuran .18, umur .95s, gravitasi 5.5), kilatan tebasan torus mustard memudar+berputar, bos terguncang + squash + flash emissive putih, angka damage "-34" melayang (Fraunces 900 2.1rem terracotta, naik 72px memudar 1.4s, posisi 66%/26%), kombo ≥2 menambah teks "Kombo ×N!" setelah 180ms. Kamera bergeser (0.75,.15,-0.85) lalu kembali; shake .16.
- Jawaban salah: kombo reset 0, HP pemain -15. Bos menerjang maju .95 selama 1.15s, lengan terangkat, melempar batu dodecahedron .3 yang melengkung .42s ke petualang; dampak: burst 40 partikel, shake .2, angka "-15" di sisi pemain (20%/26%), petualang terguncang+squash. Total 1.5s.
- Bos tumbang (HP ≤0): setelah serangan benar selesai, mode win 2.6s — bos roboh rotate z 1.25 turun .55, burst perayaan 90 partikel 5 warna, teks "BOS TUMBANG!", petualang melompat gembira pedang terangkat. Pil kombo jadi "BOS TUMBANG! Gerbang SKD terbuka — +120 XP untukmu." Stempel lingkaran "BOS TUMBANG / Gerbang SKD · +120 XP" tercap slam setelah 1.95s dan stempel Bos Gerbang SKD di profil ikut tercap.
- Teks pil kombo: benar "Kombo ×N! HP bos tersisa X."; salah "Kombo terputus. HP-mu tersisa X — tetap semangat!". Petunjuk Kak Nara berganti per keadaan (serangan masuk/kombo/salah/tumbang) dan per soal berikutnya.
- Kamera: seret horizontal mengorbit yaw ±.55, pitch -.16..+.3 (touch-action pan-y agar scroll vertikal tetap jalan), klik dua kali reset orbit; goyangan halus sin .55Hz; shake acak saat dampak. Reduced-motion: shake & sway mati, animasi damage/stempel dipercepat/dihilangkan.
- Fallback WebGL gagal: panggung menampilkan "Arena 3D tidak termuat di perangkat ini — battle tetap bisa dimainkan lewat soal di bawah." dan battle soal tetap jalan penuh. Canvas role img + aria-label "Arena battle 3D: petualang melawan Penjaga Gerbang SKD. Seret untuk mengintip sudut arena."
- Performa mobile: geometri primitif ringan tanpa tekstur/aset eksternal (sprite partikel dibuat dari canvas 64px), pixelRatio dibatasi 1.8, shadow map 1024, satu directional shadow, partikel Points sekali pakai dibuang setelah umur habis, render hanya saat layar battle aktif (cek ukuran mount tiap frame), dt dibatasi .05. Di produksi: pertahankan batas ini, pertimbangkan pause saat tab tersembunyi dan turunkan shadow/pixelRatio di perangkat lemah.

### 4. Yang TIDAK boleh berubah vs yang bebas disesuaikan Zeta

Tidak boleh berubah dari mockup (identitas arah pilihan boss):

- Palet terracotta #c2502e / teal #14665f / mustard #d9a441 di atas papirus #efe0c3–#fff8e9, teks ink #33241a; Fraunces display + Plus Jakarta Sans body (+ Caveat untuk tulisan tangan Kak Nara).
- Bahasa visual papirus-stempel-rute: tekstur titik+serat papirus, border dashed pada kartu dunia/papan peta/frame hero, badge & koleksi stempel tinta miring, rute putus-putus antar simpul, pita motif geometris.
- GRATIS SEMUANYA di semua layar: tidak ada Premium, harga, gerbang kuota/iklan; login hanya untuk menyimpan progres; landing & pencarian formasi publik tanpa login.
- Struktur layar & copy inti: landing (tagline "Semua Ilmu, Satu Petualangan.", banner GRATIS SEMUANYA, 3 statistik), Pilih Duniamu (CPNS & UTBK-SNBT Live·Gratis, PPPK & Bahasa Inggris Segera Hadir), Peta Perjalanan 7 simpul TWK–TIU–TKP–Jembatan SKD–Gerbang Bos–Kota Formasi dengan Kak Nara pemandu peta, pencarian formasi 28.683 SSCASN dengan matcher jurusan, battle turn-based 1 soal = 1 giliran dengan Kak Nara, profil dengan Koleksi Stempel Perjalanan.
- Battle 3D Three.js sungguhan (bukan gambar statis): petualang vs golem Penjaga Gerbang, tiga variasi arena Gerbang Candi/Pelabuhan Rempah/Pegunungan Teal, serangan benar = tebasan + partikel + angka damage + HP bos turun + kombo naik, salah = serangan balik batu + HP pemain turun + kombo putus, bos tumbang = roboh + stempel tercap +120 XP, fallback soal tetap bisa dimainkan bila WebGL gagal.
- Kak Nara hadir sebagai pemandu di landing, peta, battle, dan profil dengan nada menyemangati.

Bebas disesuaikan Zeta:

- Implementasi teknis: framework/komponen/routing produksi, cara memuat font, pemecahan CSS token, bundling Three.js, struktur data soal/formasi/progres asli menggantikan data contoh mockup.
- Ilustrasi hero & ikon dunia/simpul/stempel digambar ulang asal gaya & paletnya sama; posisi persis simpul peta boleh disesuaikan dengan data bab asli asal urutan rute & statusnya terbaca.
- Angka gameplay produksi (damage, HP, XP, jumlah soal, fase bos try out) boleh di-balance ulang asal pola turn/kombo/stempelnya sama; soal contoh mockup diganti bank soal asli.
- Detail props arena boleh ditambah/dikurangi demi performa asal tiga variasi arena tetap dikenali; optimasi mobile (pixelRatio, shadow, pause) bebas ditingkatkan.
- Copy pendukung boleh disesuaikan konteks data asli (mis. jumlah formasi bila berubah, nama bab UTBK) asal pesan gratis semuanya & nada Kak Nara dipertahankan; catatan "contoh mockup" di pencarian formasi diganti keterangan data resmi.
- Dua arah lain (Komik Petualangan, Perpustakaan Ajaib) tidak ikut diimplementasikan sebagai tema; boleh jadi bahasa visual event/editorial di kemudian hari bila Mada/Moona memutuskan.

Catatan jujur verifikasi mockup: audit desktop & mobile 390px overflow 0 tanpa console error; probe membuktikan ganti tema/arena, klik simpul peta, filter jurusan, jawaban benar/salah, bos tumbang + stempel tercap. Seret-orbit canvas terpasang (pointer events + petunjuk on-screen) tetapi belum teruji probe otomatis.

Mama Moona, handoff-nya sudah Iofi tulis lengkap dari source mockup-nya ya — Zeta tinggal implementasi per irisan sesuai brief Mama 😝🎨
