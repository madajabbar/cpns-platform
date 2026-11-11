#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Drill Batch 1a — TIU +20 (DP-TIU505..524): 2 per 10 topik.
Semua naskah ORISINAL. Output: content/cpns/drill_batch1a_tiu.json"""

ITEMS = [
    # ---- verbal - analogi (2) ----
    {
        "id": "DP-TIU505", "subtes": "TIU", "topik": "verbal - analogi",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Guru : Mengajar :: Pekerja : …",
        "opsi": [
            {"kunci": "A", "teks": "memasak", "skor": 0},
            {"kunci": "B", "teks": "membangun", "skor": 0},
            {"kunci": "C", "teks": "bekerja", "skor": 5},
            {"kunci": "D", "teks": "mencipta", "skor": 0},
            {"kunci": "E", "teks": "melayani", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Guru pekerjaannya mengajar; pekerja pekerjaannya bekerja. Hubungannya berupa profesi terhadap kegiatan utamanya.",
    },
    {
        "id": "DP-TIU506", "subtes": "TIU", "topik": "verbal - analogi",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Kunci : Pintu :: Kombinasi : …",
        "opsi": [
            {"kunci": "A", "teks": "brankas", "skor": 5},
            {"kunci": "B", "teks": "gembok", "skor": 0},
            {"kunci": "C", "teks": "pagar", "skor": 0},
            {"kunci": "D", "teks": "jendela", "skor": 0},
            {"kunci": "E", "teks": "gerbang", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Kunci digunakan untuk membuka pintu; kombinasi digunakan untuk membuka brankas. Hubungannya berupa alat buka.",
    },
    # ---- verbal - silogisme (2) ----
    {
        "id": "DP-TIU507", "subtes": "TIU", "topik": "verbal - silogisme",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Semua siswa kelas X pandai matematika. Budi adalah siswa kelas X. Simpulan yang sah adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Budi pandai matematika", "skor": 5},
            {"kunci": "B", "teks": "Budi tidak pandai matematika", "skor": 0},
            {"kunci": "C", "teks": "Semua yang pandai matematika adalah siswa kelas X", "skor": 0},
            {"kunci": "D", "teks": "Budi bukan siswa kelas X", "skor": 0},
            {"kunci": "E", "teks": "Sebagian siswa kelas X tidak pandai matematika", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Karena seluruh siswa kelas X pandai matematika dan Budi siswa kelas X, maka Budi pandai matematika.",
    },
    {
        "id": "DP-TIU508", "subtes": "TIU", "topik": "verbal - silogisme",
        "kesulitan": "sulit", "hp": 35,
        "pertanyaan": "Tidak ada kucing yang bisa terbang. Semua makhluk bersayap bisa terbang. Simpulan yang sah adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Kucing adalah makhluk bersayap", "skor": 0},
            {"kunci": "B", "teks": "Kucing bukan makhluk bersayap", "skor": 5},
            {"kunci": "C", "teks": "Semua kucing bisa terbang", "skor": 0},
            {"kunci": "D", "teks": "Sebagian makhluk bersayap adalah kucing", "skor": 0},
            {"kunci": "E", "teks": "Semua makhluk bersayap adalah kucing", "skor": 0},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Karena semua makhluk bersayap bisa terbang dan kucing tidak bisa terbang, maka kucing bukan makhluk bersayap.",
    },
    # ---- verbal - analitis (2) ----
    {
        "id": "DP-TIU509", "subtes": "TIU", "topik": "verbal - analitis",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Empat orang A, B, C, D duduk berjajar. B di ujung kiri, D di ujung kanan, A tidak di ujung, dan C tepat di sebelah kanan A. Urutan dari kiri ke kanan adalah…",
        "opsi": [
            {"kunci": "A", "teks": "B, A, C, D", "skor": 5},
            {"kunci": "B", "teks": "B, C, A, D", "skor": 0},
            {"kunci": "C", "teks": "A, B, C, D", "skor": 0},
            {"kunci": "D", "teks": "B, A, D, C", "skor": 0},
            {"kunci": "E", "teks": "B, D, A, C", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "B di ujung kiri dan D di ujung kanan. A mengisi posisi kedua, C tepat di kanan A sehingga posisi ketiga. Urutan B-A-C-D.",
    },
    {
        "id": "DP-TIU510", "subtes": "TIU", "topik": "verbal - analitis",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Aturan loket: berkebutuhan khusus didahulukan, lalu lansia, lalu ibu hamil, lalu umum. Di antara Tono (umum), Bu Sari (lansia), Pak Joko (berkebutuhan khusus), dan Mba Dewi (hamil), siapa yang dilayani paling kedua?",
        "opsi": [
            {"kunci": "A", "teks": "Tono", "skor": 0},
            {"kunci": "B", "teks": "Bu Sari", "skor": 5},
            {"kunci": "C", "teks": "Pak Joko", "skor": 0},
            {"kunci": "D", "teks": "Mba Dewi", "skor": 0},
            {"kunci": "E", "teks": "Tidak dapat ditentukan", "skor": 0},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Urutan prioritas: Pak Joko (pertama), lalu Bu Sari sebagai lansia (kedua), kemudian Mba Dewi, lalu Tono.",
    },
    # ---- numerik - berhitung (2) ----
    {
        "id": "DP-TIU511", "subtes": "TIU", "topik": "numerik - berhitung",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "35% dari 80 adalah…",
        "opsi": [
            {"kunci": "A", "teks": "26", "skor": 0},
            {"kunci": "B", "teks": "27", "skor": 0},
            {"kunci": "C", "teks": "28", "skor": 5},
            {"kunci": "D", "teks": "30", "skor": 0},
            {"kunci": "E", "teks": "32", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "35% × 80 = 0,35 × 80 = 28.",
    },
    {
        "id": "DP-TIU512", "subtes": "TIU", "topik": "numerik - berhitung",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Hasil dari 2/5 × 15/8 adalah…",
        "opsi": [
            {"kunci": "A", "teks": "3/2", "skor": 0},
            {"kunci": "B", "teks": "1/2", "skor": 0},
            {"kunci": "C", "teks": "3/4", "skor": 5},
            {"kunci": "D", "teks": "5/8", "skor": 0},
            {"kunci": "E", "teks": "2/3", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "2/5 × 15/8 = (2×15)/(5×8) = 30/40 = 3/4.",
    },
    # ---- numerik - deret angka (2) ----
    {
        "id": "DP-TIU513", "subtes": "TIU", "topik": "numerik - deret angka",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Lanjutkan deret: 5, 10, 20, 40, …",
        "opsi": [
            {"kunci": "A", "teks": "60", "skor": 0},
            {"kunci": "B", "teks": "70", "skor": 0},
            {"kunci": "C", "teks": "80", "skor": 5},
            {"kunci": "D", "teks": "90", "skor": 0},
            {"kunci": "E", "teks": "100", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Setiap suku dikali 2: 40 × 2 = 80.",
    },
    {
        "id": "DP-TIU514", "subtes": "TIU", "topik": "numerik - deret angka",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Lanjutkan deret: 2, 3, 5, 8, 13, …",
        "opsi": [
            {"kunci": "A", "teks": "18", "skor": 0},
            {"kunci": "B", "teks": "19", "skor": 0},
            {"kunci": "C", "teks": "20", "skor": 0},
            {"kunci": "D", "teks": "21", "skor": 5},
            {"kunci": "E", "teks": "22", "skor": 0},
        ],
        "kunci_jawaban": "D",
        "pembahasan": "Deret Fibonacci: setiap suku merupakan jumlah dua suku sebelumnya, 8 + 13 = 21.",
    },
    # ---- numerik - perbandingan kuantitatif (2) ----
    {
        "id": "DP-TIU515", "subtes": "TIU", "topik": "numerik - perbandingan kuantitatif",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "x = √81 dan y = 27 ÷ 3. Simpulan yang tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "x > y", "skor": 0},
            {"kunci": "B", "teks": "x < y", "skor": 0},
            {"kunci": "C", "teks": "x = y", "skor": 5},
            {"kunci": "D", "teks": "x = 2y", "skor": 0},
            {"kunci": "E", "teks": "hubungan tidak dapat ditentukan", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "x = 9 dan y = 9, sehingga x = y.",
    },
    {
        "id": "DP-TIU516", "subtes": "TIU", "topik": "numerik - perbandingan kuantitatif",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "A = 20% dari 150 dan B = 1/3 dari 60. Simpulan yang tepat adalah…",
        "opsi": [
            {"kunci": "A", "teks": "A > B", "skor": 5},
            {"kunci": "B", "teks": "A < B", "skor": 0},
            {"kunci": "C", "teks": "A = B", "skor": 0},
            {"kunci": "D", "teks": "A = 2B", "skor": 0},
            {"kunci": "E", "teks": "hubungan tidak dapat ditentukan", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "A = 20% × 150 = 30 dan B = 1/3 × 60 = 20, sehingga A > B.",
    },
    # ---- numerik - soal cerita (2) ----
    {
        "id": "DP-TIU517", "subtes": "TIU", "topik": "numerik - soal cerita",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Sebuah barang dihargai Rp120.000,00 dan mendapat diskon 25%. Harga setelah diskon adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Rp85.000,00", "skor": 0},
            {"kunci": "B", "teks": "Rp88.000,00", "skor": 0},
            {"kunci": "C", "teks": "Rp90.000,00", "skor": 5},
            {"kunci": "D", "teks": "Rp92.000,00", "skor": 0},
            {"kunci": "E", "teks": "Rp95.000,00", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Diskon = 25% × 120.000 = 30.000, sehingga harga akhir = 120.000 − 30.000 = 90.000.",
    },
    {
        "id": "DP-TIU518", "subtes": "TIU", "topik": "numerik - soal cerita",
        "kesulitan": "sulit", "hp": 35,
        "pertanyaan": "Sebuah mobil melaju 60 km/jam selama 2 jam, lalu 40 km/jam selama 3 jam. Kecepatan rata-ratanya adalah…",
        "opsi": [
            {"kunci": "A", "teks": "44 km/jam", "skor": 0},
            {"kunci": "B", "teks": "46 km/jam", "skor": 0},
            {"kunci": "C", "teks": "48 km/jam", "skor": 5},
            {"kunci": "D", "teks": "50 km/jam", "skor": 0},
            {"kunci": "E", "teks": "52 km/jam", "skor": 0},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Jarak total = 60×2 + 40×3 = 120 + 120 = 240 km; waktu total 5 jam. Kecepatan rata-rata = 240 ÷ 5 = 48 km/jam.",
    },
    # ---- figural - analogi gambar (2) ----
    {
        "id": "DP-TIU519", "subtes": "TIU", "topik": "figural - analogi gambar",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Sebuah 'persegi diarsir tipis' berubah menjadi 'persegi diarsir tebal' dengan aturan: arsiran diperbanyak. Bentuk yang mengikuti aturan yang sama adalah…",
        "opsi": [
            {"kunci": "A", "teks": "Lingkaran diarsir tipis menjadi lingkaran diarsir tebal", "skor": 5},
            {"kunci": "B", "teks": "Lingkaran diarsir tebal menjadi lingkaran diarsir tipis", "skor": 0},
            {"kunci": "C", "teks": "Persegi tanpa arsiran menjadi persegi diarsir tipis", "skor": 0},
            {"kunci": "D", "teks": "Segitiga diarsir tebal menjadi segitiga diarsir tipis", "skor": 0},
            {"kunci": "E", "teks": "Lingkaran diarsir tipis menjadi persegi diarsir tebal", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Aturan hanya memperbanyak arsiran tanpa mengubah bentuk. Pilihan A sesuai karena lingkaran diarsir tipis menjadi tebal.",
    },
    {
        "id": "DP-TIU520", "subtes": "TIU", "topik": "figural - analogi gambar",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Sebuah 'anak panah menghadap ke kanan' berputar 180° menjadi 'menghadap ke kiri'. Jika 'anak panah menghadap ke atas' diberi perlakuan yang sama, hasilnya menghadap ke…",
        "opsi": [
            {"kunci": "A", "teks": "atas", "skor": 0},
            {"kunci": "B", "teks": "bawah", "skor": 5},
            {"kunci": "C", "teks": "kanan", "skor": 0},
            {"kunci": "D", "teks": "kiri", "skor": 0},
            {"kunci": "E", "teks": "atas lalu ke bawah", "skor": 0},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Aturan adalah putaran 180° (kebalikan arah). Panah menghadap atas dibalik menjadi menghadap bawah.",
    },
    # ---- figural - ketidaksamaan (2) ----
    {
        "id": "DP-TIU521", "subtes": "TIU", "topik": "figural - ketidaksamaan",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Empat dari lima bangun berikut merupakan bangun datar tertutup. Manakah yang tidak memiliki sifat tersebut?",
        "opsi": [
            {"kunci": "A", "teks": "Persegi", "skor": 0},
            {"kunci": "B", "teks": "Segitiga", "skor": 0},
            {"kunci": "C", "teks": "Lingkaran", "skor": 0},
            {"kunci": "D", "teks": "Trapesium", "skor": 0},
            {"kunci": "E", "teks": "Garis lurus", "skor": 5},
        ],
        "kunci_jawaban": "E",
        "pembahasan": "Persegi, segitiga, lingkaran, dan trapesium adalah bangun datar tertutup, sedangkan garis lurus terbuka.",
    },
    {
        "id": "DP-TIU522", "subtes": "TIU", "topik": "figural - ketidaksamaan",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Empat dari lima bangun berikut berbentuk sama tetapi berbeda ukuran. Manakah yang tidak memiliki sifat tersebut?",
        "opsi": [
            {"kunci": "A", "teks": "Lingkaran kecil", "skor": 0},
            {"kunci": "B", "teks": "Lingkaran sedang", "skor": 0},
            {"kunci": "C", "teks": "Lingkaran besar", "skor": 0},
            {"kunci": "D", "teks": "Lingkaran raksasa", "skor": 0},
            {"kunci": "E", "teks": "Persegi kecil", "skor": 5},
        ],
        "kunci_jawaban": "E",
        "pembahasan": "Empat pilihan lain sama-sama lingkaran dengan variasi ukuran, sedangkan persegi kecil berbeda bentuk.",
    },
    # ---- figural - serial (2) ----
    {
        "id": "DP-TIU523", "subtes": "TIU", "topik": "figural - serial",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Perhatikan pola: anak panah menghadap atas, kanan, bawah, kanan, atas, … Arah anak panah yang mengisi titik-titik adalah…",
        "opsi": [
            {"kunci": "A", "teks": "kanan", "skor": 5},
            {"kunci": "B", "teks": "kiri", "skor": 0},
            {"kunci": "C", "teks": "atas", "skor": 0},
            {"kunci": "D", "teks": "bawah", "skor": 0},
            {"kunci": "E", "teks": "atas kembali", "skor": 0},
        ],
        "kunci_jawaban": "A",
        "pembahasan": "Pola berulang atas–kanan–bawah–kanan–atas–kanan; setelah atas, berikutnya kanan.",
    },
    {
        "id": "DP-TIU524", "subtes": "TIU", "topik": "figural - serial",
        "kesulitan": "sulit", "hp": 35,
        "pertanyaan": "Perhatikan pola: lingkaran kecil, sedang, besar, sedang, kecil, … Ukuran lingkaran yang mengisi titik-titik adalah…",
        "opsi": [
            {"kunci": "A", "teks": "kecil", "skor": 0},
            {"kunci": "B", "teks": "sedang", "skor": 5},
            {"kunci": "C", "teks": "besar", "skor": 0},
            {"kunci": "D", "teks": "paling kecil", "skor": 0},
            {"kunci": "E", "teks": "paling besar", "skor": 0},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Pola simetris naik lalu turun: kecil–sedang–besar–sedang–kecil–sedang, sehingga berikutnya sedang.",
    },
]

if __name__ == "__main__":
    import sys, os
    sys.path.insert(0, "/home/mada/projects/cpns-platform/soal/batch1a")
    from banklib import rebalance, ROOT
    import json
    out = os.path.join(ROOT, "content", "cpns", "drill_batch1a_tiu.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(rebalance(ITEMS), f, ensure_ascii=False, indent=1)
    print("wrote", out, len(ITEMS))
