#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Drill Batch 1a — TWK +20 (DP-TWK91..110): 4 per topik.
Semua naskah ORISINAL. Output: content/cpns/drill_batch1a_twk.json"""

ITEMS = [
    # ---- nasionalisme (4) ----
    {
        "id": "DP-TWK91", "subtes": "TWK", "topik": "nasionalisme",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Menghadapi maraknya konten yang meremehkan kedaulatan negara, sikap yang paling tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Membagikan konten tersebut agar masyarakat ikut menilai", "skor": 0},
            {"kunci": "B", "teks": "Mengabaikan karena sekadar konten", "skor": 0},
            {"kunci": "C", "teks": "Menolak dan meluruskan narasi yang merusak kedaulatan", "skor": 5},
            {"kunci": "D", "teks": "Ikut mengejek demi viral", "skor": 0},
            {"kunci": "E", "teks": "Mendukung kelompok yang menghina", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Sikap nasionalis tercermin dari penolakan dan upaya meluruskan narasi yang merusak kedaulatan, bukan turut menyebarkan atau mengejek.",
    },
    {
        "id": "DP-TWK92", "subtes": "TWK", "topik": "nasionalisme",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Pengakuan dan penghormatan terhadap simbol negara seperti bendera dan lagu kebangsaan mencerminkan…",
        "opsi": [
            {"kunci": "A", "teks": "Rasa cinta tanah air dan jiwa nasionalisme", "skor": 5},
            {"kunci": "B", "teks": "Ketaatan pada aturan tata upacara semata", "skor": 0},
            {"kunci": "C", "teks": "Ketaatan pada pimpinan", "skor": 0},
            {"kunci": "D", "teks": "Bentuk formalitas seremonial", "skor": 0},
            {"kunci": "E", "teks": "Cara menarik perhatian publik", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Penghormatan terhadap simbol negara merupakan wujud nyata rasa cinta tanah air dan nasionalisme.",
    },
    {
        "id": "DP-TWK93", "subtes": "TWK", "topik": "nasionalisme",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Dalam era globalisasi, semangat nasionalisme yang paling tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Menutup diri dari pengaruh asing", "skor": 0},
            {"kunci": "B", "teks": "Menolak seluruh nilai global", "skor": 0},
            {"kunci": "C", "teks": "Bangga pada bangsa tetap terbuka pada hal positif dunia", "skor": 5},
            {"kunci": "D", "teks": "Mengagungkan budaya asing", "skor": 0},
            {"kunci": "E", "teks": "Menganggap semua produk asing lebih baik", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Nasionalisme yang sehat tetap bangga pada bangsa namun selektif terbuka terhadap hal positif dunia tanpa kehilangan jati diri.",
    },
    {
        "id": "DP-TWK94", "subtes": "TWK", "topik": "nasionalisme",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Berbelanja produk dalam negeri dibandingkan barang impor serupa merupakan wujud…",
        "opsi": [
            {"kunci": "A", "teks": "Kesadaran mencintai produk bangsa dan memperkuat ekonomi nasional", "skor": 5},
            {"kunci": "B", "teks": "Sikap anti-asing", "skor": 0},
            {"kunci": "C", "teks": "Keterpaksaan karena harga", "skor": 0},
            {"kunci": "D", "teks": "Tindakan merugikan usaha lokal", "skor": 0},
            {"kunci": "E", "teks": "Kebiasaan tanpa makna", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Mengutamakan produk dalam negeri merupakan perwujudan nasionalisme ekonomi yang memperkuat pertumbuhan nasional.",
    },
    # ---- integritas (4) ----
    {
        "id": "DP-TWK95", "subtes": "TWK", "topik": "integritas",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Keputusan atasan merugikan kepentingan pribadi Anda meskipun sudah dipertimbangkan dengan adil. Sikap paling tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Menolak melaksanakan keputusan", "skor": 0},
            {"kunci": "B", "teks": "Melaksanakan tapi menyimpan kekesalan", "skor": 0},
            {"kunci": "C", "teks": "Melaksanakan dengan ikhlas dan taat asas", "skor": 5},
            {"kunci": "D", "teks": "Mengadu ke pihak lain", "skor": 0},
            {"kunci": "E", "teks": "Menghindari tanggung jawab", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Integritas ditunjukkan dengan melaksanakan keputusan secara taat asas meskipun tidak menguntungkan pribadi.",
    },
    {
        "id": "DP-TWK96", "subtes": "TWK", "topik": "integritas",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Anda menjanjikan sesuatu kepada rekan. Ketika itikad baik Anda diragukan, tindakan paling tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Menepati janji agar kepercayaan tetap terjaga", "skor": 5},
            {"kunci": "B", "teks": "Membatalkan janji karena tersinggung", "skor": 0},
            {"kunci": "C", "teks": "Mengabaikan janji", "skor": 0},
            {"kunci": "D", "teks": "Menunda tanpa kejelasan", "skor": 0},
            {"kunci": "E", "teks": "Menyerahkan tanggung jawab ke pihak lain", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Menepati janji merupakan cerminan integritas yang menjaga kepercayaan dan konsistensi perkataan dengan perbuatan.",
    },
    {
        "id": "DP-TWK97", "subtes": "TWK", "topik": "integritas",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Anda diberi wewenang menyetujui pengadaan barang. Kerabat Anda menawarkan barang dengan harga di atas pasar. Sikap paling tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Memilih barang kualitas sama dengan harga termurah", "skor": 5},
            {"kunci": "B", "teks": "Membeli dari kerabat karena hubungan keluarga", "skor": 0},
            {"kunci": "C", "teks": "Membeli dari kerabat dengan harga normal", "skor": 0},
            {"kunci": "D", "teks": "Menolak semua penawaran", "skor": 0},
            {"kunci": "E", "teks": "Membeli mahal untuk menjaga relasi", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Integritas menuntut pengambilan keputusan berdasarkan kepentingan publik dan nilai terbaik, bukan hubungan pribadi.",
    },
    {
        "id": "DP-TWK98", "subtes": "TWK", "topik": "integritas",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Anda terlambat mengumpulkan laporan karena alasan yang kurang kuat. Sikap paling tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Mengakui keterlambatan dan memperbaiki diri", "skor": 5},
            {"kunci": "B", "teks": "Mencari alasan pembenar", "skor": 0},
            {"kunci": "C", "teks": "Menyalahkan orang lain", "skor": 0},
            {"kunci": "D", "teks": "Menutup-nutupi keterlambatan", "skor": 0},
            {"kunci": "E", "teks": "Mengabaikan tenggat", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Mengakui kesalahan dan memperbaiki diri merupakan esensi integritas yang jujur dan bertanggung jawab.",
    },
    # ---- bela negara (4) ----
    {
        "id": "DP-TWK99", "subtes": "TWK", "topik": "bela negara",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Wujud bela negara paling sederhana yang dapat dilakukan setiap warga adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Mematuhi hukum dan menjaga ketertiban", "skor": 5},
            {"kunci": "B", "teks": "Ikut wajib militer", "skor": 0},
            {"kunci": "C", "teks": "Berdemonstrasi menentang pemerintah", "skor": 0},
            {"kunci": "D", "teks": "Menghindar dari kewajiban pajak", "skor": 0},
            {"kunci": "E", "teks": "Meninggalkan negara", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Mematuhi hukum dan menjaga ketertiban merupakan bela negara nonfisik yang dapat dilakukan semua warga dalam kehidupan sehari-hari.",
    },
    {
        "id": "DP-TWK100", "subtes": "TWK", "topik": "bela negara",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Di era digital, kontribusi nyata bela negara yang paling relevan adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Menjaga keamanan informasi dan melawan hoaks", "skor": 5},
            {"kunci": "B", "teks": "Menyebarkan segala informasi dengan cepat", "skor": 0},
            {"kunci": "C", "teks": "Membuka data pribadi ke publik", "skor": 0},
            {"kunci": "D", "teks": "Membagikan berita tanpa verifikasi", "skor": 0},
            {"kunci": "E", "teks": "Menyerang pihak yang berbeda pendapat", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Menjaga keamanan informasi dan melawan hoaks adalah bela negara era digital yang melindungi ketahanan nasional dari disinformasi.",
    },
    {
        "id": "DP-TWK101", "subtes": "TWK", "topik": "bela negara",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Rela berkorban untuk bangsa dapat diwujudkan dalam bentuk…",
        "opsi": [
            {"kunci": "A", "teks": "Mengorbankan kepentingan pribadi demi kepentingan umum", "skor": 5},
            {"kunci": "B", "teks": "Mementingkan kelompok sendiri", "skor": 0},
            {"kunci": "C", "teks": "Menuntut imbalan berlebih", "skor": 0},
            {"kunci": "D", "teks": "Menghindari pekerjaan berat", "skor": 0},
            {"kunci": "E", "teks": "Mengutamakan keuntungan pribadi", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Kerelaan berkorban diwujudkan dengan mengedepankan kepentingan umum di atas kepentingan pribadi.",
    },
    {
        "id": "DP-TWK102", "subtes": "TWK", "topik": "bela negara",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Bela negara nonfisik yang paling sesuai bagi pelajar adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Belajar tekun dan menguasai ilmu pengetahuan", "skor": 5},
            {"kunci": "B", "teks": "Ikut latihan militer", "skor": 0},
            {"kunci": "C", "teks": "Menjadi tentara", "skor": 0},
            {"kunci": "D", "teks": "Menghentikan pendidikan", "skor": 0},
            {"kunci": "E", "teks": "Bekerja di luar negeri", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Bagi pelajar, bela negara nonfisik diwujudkan dengan belajar tekun untuk membangun kapasitas sumber daya manusia bangsa.",
    },
    # ---- pilar negara (4) ----
    {
        "id": "DP-TWK103", "subtes": "TWK", "topik": "pilar negara",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Pancasila sebagai dasar negara berfungsi sebagai…",
        "opsi": [
            {"kunci": "A", "teks": "Sumber dari segala sumber hukum", "skor": 5},
            {"kunci": "B", "teks": "Lambang kebesaran bangsa", "skor": 0},
            {"kunci": "C", "teks": "Dokumen sejarah", "skor": 0},
            {"kunci": "D", "teks": "Norma sopan santun", "skor": 0},
            {"kunci": "E", "teks": "Simbol kedaerahan", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Sebagai dasar negara, Pancasila menjadi sumber dari segala sumber hukum di Indonesia.",
    },
    {
        "id": "DP-TWK104", "subtes": "TWK", "topik": "pilar negara",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Perubahan Undang-Undang Dasar 1945 yang telah dilakukan dikenal dengan istilah…",
        "opsi": [
            {"kunci": "A", "teks": "Amandemen", "skor": 5},
            {"kunci": "B", "teks": "Ratifikasi", "skor": 0},
            {"kunci": "C", "teks": "Deklarasi", "skor": 0},
            {"kunci": "D", "teks": "Reformasi", "skor": 0},
            {"kunci": "E", "teks": "Rekonstruksi", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Perubahan UUD 1945 dilakukan melalui amandemen, yang dalam sejarah Indonesia telah berlangsung sebanyak empat kali.",
    },
    {
        "id": "DP-TWK105", "subtes": "TWK", "topik": "pilar negara",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Semboyan 'Bhinneka Tunggal Ika' mengandung makna…",
        "opsi": [
            {"kunci": "A", "teks": "Berbeda-beda tetapi tetap satu jua", "skor": 5},
            {"kunci": "B", "teks": "Satu bangsa satu bahasa", "skor": 0},
            {"kunci": "C", "teks": "Bersatu kita teguh", "skor": 0},
            {"kunci": "D", "teks": "Kesatuan tanpa keberagaman", "skor": 0},
            {"kunci": "E", "teks": "Hidup rukun antarumat", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "'Bhinneka Tunggal Ika' berarti berbeda-beda tetapi tetap satu, menjadi semboyan pemersatu keberagaman Indonesia.",
    },
    {
        "id": "DP-TWK106", "subtes": "TWK", "topik": "pilar negara",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Kedaulatan rakyat dalam UUD 1945 ditegaskan melalui prinsip…",
        "opsi": [
            {"kunci": "A", "teks": "Pemerintahan berdasar musyawarah dan permusyawaratan wakil-wakil rakyat", "skor": 5},
            {"kunci": "B", "teks": "Pemerintahan otoriter", "skor": 0},
            {"kunci": "C", "teks": "Kekuasaan mutlak penguasa", "skor": 0},
            {"kunci": "D", "teks": "Pemerintahan militer", "skor": 0},
            {"kunci": "E", "teks": "Kekuasaan turun-temurun", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "UUD 1945 menegaskan kedaulatan di tangan rakyat dan dilaksanakan menurut UUD, antara lain lewat permusyawaratan perwakilan rakyat.",
    },
    # ---- bahasa negara (4) ----
    {
        "id": "DP-TWK107", "subtes": "TWK", "topik": "bahasa negara",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Fungsi utama bahasa Indonesia sebagai bahasa negara adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Bahasa resmi kenegaraan dan komunikasi antarwarga", "skor": 5},
            {"kunci": "B", "teks": "Bahasa daerah paling populer", "skor": 0},
            {"kunci": "C", "teks": "Bahasa perdagangan internasional", "skor": 0},
            {"kunci": "D", "teks": "Bahasa warisan kolonial", "skor": 0},
            {"kunci": "E", "teks": "Bahasa kaum terpelajar saja", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Bahasa Indonesia berfungsi sebagai bahasa resmi kenegaraan, pengantar pendidikan, dan alat pemersatu antardaerah.",
    },
    {
        "id": "DP-TWK108", "subtes": "TWK", "topik": "bahasa negara",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Penulisan kata yang sesuai kaidah baku (EYD) adalah…",
        "opsi": [
            {"kunci": "A", "teks": "akta", "skor": 5},
            {"kunci": "B", "teks": "aqta", "skor": 0},
            {"kunci": "C", "teks": "akte", "skor": 0},
            {"kunci": "D", "teks": "accta", "skor": 0},
            {"kunci": "E", "teks": "acta", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Bentuk baku menurut kaidah bahasa Indonesia adalah 'akta', bukan 'akte' atau 'aqta'.",
    },
    {
        "id": "DP-TWK109", "subtes": "TWK", "topik": "bahasa negara",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Kalimat efektif yang tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Para siswa mengikuti ujian dengan tertib.", "skor": 5},
            {"kunci": "B", "teks": "Para siswa-siswa mengikuti ujian dengan tertib.", "skor": 0},
            {"kunci": "C", "teks": "Siswa-siswa mengikuti ujian dengan tertib sekalian.", "skor": 0},
            {"kunci": "D", "teks": "Para siswa mengikuti dengan tertib ujian.", "skor": 0},
            {"kunci": "E", "teks": "Siswa mengikuti para ujian dengan tertib.", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Kalimat efektif menghindari pemakaian kata yang mubazir seperti 'para' diiringi pengulangan 'siswa-siswa'.",
    },
    {
        "id": "DP-TWK110", "subtes": "TWK", "topik": "bahasa negara",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Peran bahasa Indonesia sebagai bahasa persatuan adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Menjembatani komunikasi antarsuku di seluruh Indonesia", "skor": 5},
            {"kunci": "B", "teks": "Menggantikan seluruh bahasa daerah", "skor": 0},
            {"kunci": "C", "teks": "Hanya dipakai di pemerintahan", "skor": 0},
            {"kunci": "D", "teks": "Menghapus keberagaman bahasa", "skor": 0},
            {"kunci": "E", "teks": "Menjadi bahasa resmi dunia", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Bahasa Indonesia menyatukan komunikasi antardaerah tanpa menghapus bahasa daerah, memperkuat ikatan kebangsaan.",
    },
]

if __name__ == "__main__":
    import sys, os
    sys.path.insert(0, "/home/mada/projects/cpns-platform/soal/batch1a")
    from banklib import rebalance, ROOT
    import json
    out = os.path.join(ROOT, "content", "cpns", "drill_batch1a_twk.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(rebalance(ITEMS), f, ensure_ascii=False, indent=1)
    print("wrote", out, len(ITEMS))
