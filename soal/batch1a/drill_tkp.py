#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Drill Batch 1a — TKP +20 (DP-TKP061..080): pelayanan publik 4, jejaring 3, sosial budaya 3, TIK 3, profesionalisme 3, anti radikalisme 4.
Semua naskah ORISINAL. Output: content/cpns/drill_batch1a_tkp.json"""

ITEMS = [
    # ---- pelayanan publik (4) ----
    {
        "id": "DP-TKP061", "subtes": "TKP", "topik": "pelayanan publik",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Seorang warga datang tepat saat jam istirahat dan meminta pelayanan darurat. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Menolak karena sedang istirahat", "skor": 1},
            {"kunci": "B", "teks": "Melayani seperlunya agar tetap bisa istirahat", "skor": 3},
            {"kunci": "C", "teks": "Melayani kebutuhan darurat dengan baik lalu kembali istirahat", "skor": 5},
            {"kunci": "D", "teks": "Menyerahkan ke petugas lain", "skor": 2},
            {"kunci": "E", "teks": "Meminta warga datang setelah istirahat", "skor": 2},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Melayani kebutuhan darurat mencerminkan prioritas pada keselamatan warga. Menolak atau menunda berisiko merugikan warga.",
    },
    {
        "id": "DP-TKP062", "subtes": "TKP", "topik": "pelayanan publik",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Warga sangat mengapresiasi layanan Anda dan ingin memberi hadiah sebagai tanda terima kasih. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Menerima karena warga ikhlas", "skor": 1},
            {"kunci": "B", "teks": "Menolak dengan santun karena bertugas melayani", "skor": 5},
            {"kunci": "C", "teks": "Menerima separuh hadiah", "skor": 1},
            {"kunci": "D", "teks": "Menerima lalu membagikan ke rekan", "skor": 1},
            {"kunci": "E", "teks": "Menerima diam-diam agar tidak menyinggung", "skor": 2},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Menolak dengan santun menjaga integritas dan mencegah konflik kepentingan. Menerima hadiah melanggar etika pelayanan publik.",
    },
    {
        "id": "DP-TKP063", "subtes": "TKP", "topik": "pelayanan publik",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Warga mengajukan permohonan yang sebenarnya tidak sesuai prosedur, tetapi ia sangat memohon. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Menerima permohonan agar warga senang", "skor": 2},
            {"kunci": "B", "teks": "Menolak tanpa penjelasan", "skor": 1},
            {"kunci": "C", "teks": "Menjelaskan prosedur dan membantu warga memenuhinya", "skor": 5},
            {"kunci": "D", "teks": "Menerima dengan imbalan", "skor": 1},
            {"kunci": "E", "teks": "Menyerahkan ke atasan tanpa menjelaskan", "skor": 3},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Menjelaskan prosedur dan membantu memenuhinya adalah solusi yang adil dan menghormati warga tanpa melanggar aturan.",
    },
    {
        "id": "DP-TKP064", "subtes": "TKP", "topik": "pelayanan publik",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Anda melihat antrean pelayanan tidak tertib karena kurangnya petugas pengarah. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Mengabaikan karena bukan tugas Anda", "skor": 1},
            {"kunci": "B", "teks": "Membantu mengarahkan warga saat Anda sempat", "skor": 5},
            {"kunci": "C", "teks": "Membentak agar antrean tertib", "skor": 1},
            {"kunci": "D", "teks": "Menunggu petugas pengarah datang", "skor": 2},
            {"kunci": "E", "teks": "Mengusulkan penambahan petugas pada atasan", "skor": 4},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Membantu mengarahkan langsung meredakan kekacauan. Mengusulkan penambahan petugas juga baik, tetapi menolong saat itu lebih segera.",
    },
    # ---- jejaring kerja (3) ----
    {
        "id": "DP-TKP065", "subtes": "TKP", "topik": "jejaring kerja",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Rekan dari unit lain meminta tolong memberi masukan atas dokumen yang sedang ia susun. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Menolak karena bukan unit Anda", "skor": 1},
            {"kunci": "B", "teks": "Memberi masukan membangun dan mendorong kerja sama", "skor": 5},
            {"kunci": "C", "teks": "Memberi masukan asal-asalan", "skor": 1},
            {"kunci": "D", "teks": "Menunda hingga lupa", "skor": 2},
            {"kunci": "E", "teks": "Memberi masukan lalu menganggap itu beban", "skor": 3},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Memberi masukan membangun memperkuat jejaring lintas unit. Menunda atau menolak melemahkan kolaborasi.",
    },
    {
        "id": "DP-TKP066", "subtes": "TKP", "topik": "jejaring kerja",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Dalam diskusi tim, Anda punya ide yang berbeda dari mayoritas. Sikap paling tepat…",
        "opsi": [
            {"kunci": "A", "teks": "Memaksakan ide Anda", "skor": 1},
            {"kunci": "B", "teks": "Mengikuti mayoritas tanpa menyampaikan pertimbangan", "skor": 3},
            {"kunci": "C", "teks": "Menyampaikan ide dengan argumen logis dan terbuka pada masukan", "skor": 5},
            {"kunci": "D", "teks": "Diam agar tidak dianggap pembangkang", "skor": 2},
            {"kunci": "E", "teks": "Menolak keputusan mayoritas", "skor": 1},
        ],
        "kunci_jawaban": "C",
        "pembahasan": "Menyampaikan ide dengan argumen logis memperkaya keputusan tim. Mengikuti mayoritas membabi buta menghilangkan nilai diskusi.",
    },
    {
        "id": "DP-TKP067", "subtes": "TKP", "topik": "jejaring kerja",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Anda mendapat keberhasilan berkat bantuan besar rekan tim. Saat dipuji atasan, sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Menerima pujian sendiri", "skor": 2},
            {"kunci": "B", "teks": "Mengakui kontribusi tim dan rekan di depan atasan", "skor": 5},
            {"kunci": "C", "teks": "Mengabaikan jasa rekan", "skor": 1},
            {"kunci": "D", "teks": "Menyalahkan tim bila gagal", "skor": 1},
            {"kunci": "E", "teks": "Membagikan pujian hanya ke sebagian rekan", "skor": 3},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Mengakui kontribusi tim memperkuat jejaring dan menunjukkan kerendahan hati. Menerima sendiri menggerus solidaritas.",
    },
    # ---- sosial budaya (3) ----
    {
        "id": "DP-TKP068", "subtes": "TKP", "topik": "sosial budaya",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Di lingkungan kerja terdapat rekan dengan bahasa daerah berbeda yang sesekali berbicara dalam bahasa daerahnya. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Menertawakan logatnya", "skor": 1},
            {"kunci": "B", "teks": "Menghormati sebagai bagian dari kekayaan budaya", "skor": 5},
            {"kunci": "C", "teks": "Melarangnya berbicara bahasa daerah", "skor": 1},
            {"kunci": "D", "teks": "Mengabaikannya", "skor": 2},
            {"kunci": "E", "teks": "Meniru untuk bercanda", "skor": 1},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Menghormati bahasa daerah sebagai kekayaan budaya menunjukkan sikap toleran dan inklusif.",
    },
    {
        "id": "DP-TKP069", "subtes": "TKP", "topik": "sosial budaya",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Ada perbedaan pandangan agama dalam diskusi ringan antar rekan yang mulai memanas. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Ikut memihak salah satu", "skor": 1},
            {"kunci": "B", "teks": "Meluruskan agar diskusi tetap santun dan tidak menyinggung", "skor": 5},
            {"kunci": "C", "teks": "Menghasut rekan lain", "skor": 1},
            {"kunci": "D", "teks": "Menertawakan perbedaan", "skor": 1},
            {"kunci": "E", "teks": "Diam dan membiarkan memanas", "skor": 2},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Meluruskan agar diskusi tetap santun menjaga kerukunan dan mencegah konflik berbasis perbedaan keyakinan.",
    },
    {
        "id": "DP-TKP070", "subtes": "TKP", "topik": "sosial budaya",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Warga sekitar menggelar kegiatan sosial dan mengundang Anda. Namun saat bersamaan ada tugas kantor. Sikap paling tepat…",
        "opsi": [
            {"kunci": "A", "teks": "Menolak karena sibuk", "skor": 1},
            {"kunci": "B", "teks": "Menyelesaikan tugas lalu hadir jika sempat", "skor": 5},
            {"kunci": "C", "teks": "Hadir lalu meninggalkan tugas", "skor": 2},
            {"kunci": "D", "teks": "Mengirim sumbangan tanpa hadir", "skor": 4},
            {"kunci": "E", "teks": "Mengabaikan undangan", "skor": 1},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Menyelesaikan tugas lalu hadir jika sempat menyeimbangkan tanggung jawab dan kepedulian sosial. Menyumbang juga baik, tetapi kehadiran lebih bermakna.",
    },
    # ---- teknologi informasi dan komunikasi (3) ----
    {
        "id": "DP-TKP071", "subtes": "TKP", "topik": "teknologi informasi dan komunikasi",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Anda menerima permintaan teman di media sosial yang mengaku butuh transfer dana mendesak. Sikap And…",
        "opsi": [
            {"kunci": "A", "teks": "Langsung mentransfer", "skor": 1},
            {"kunci": "B", "teks": "Memverifikasi lewat panggilan langsung sebelum bertindak", "skor": 5},
            {"kunci": "C", "teks": "Membagikan info itu ke orang lain", "skor": 1},
            {"kunci": "D", "teks": "Menolak mentah-mentah", "skor": 3},
            {"kunci": "E", "teks": "Mengabaikan", "skor": 2},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Memverifikasi lewat panggilan langsung mencegah penipuan bermodus sosial engineering. Menolak mentah-mentah kurang membantu bila memang teman.",
    },
    {
        "id": "DP-TKP072", "subtes": "TKP", "topik": "teknologi informasi dan komunikasi",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Anda menemukan surel resmi yang meminta data pribadi Anda dengan alasan verifikasi akun. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Mengisi data pribadi segera", "skor": 1},
            {"kunci": "B", "teks": "Memeriksa keaslian pengirim melalui kanal resmi", "skor": 5},
            {"kunci": "C", "teks": "Meneruskan surel ke rekan", "skor": 1},
            {"kunci": "D", "teks": "Membalas dengan data", "skor": 1},
            {"kunci": "E", "teks": "Mengabaikan semua surel", "skor": 2},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Memeriksa keaslian melalui kanal resmi melindungi data pribadi dari penipuan phishing.",
    },
    {
        "id": "DP-TKP073", "subtes": "TKP", "topik": "teknologi informasi dan komunikasi",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Komputer kantor yang Anda pakai terkena virus setelah membuka lampiran. Sikap paling tepat…",
        "opsi": [
            {"kunci": "A", "teks": "Menutup-nutupi agar tidak ditegur", "skor": 1},
            {"kunci": "B", "teks": "Melaporkan ke pengelola TI dan mengikuti prosedur pemulihan", "skor": 5},
            {"kunci": "C", "teks": "Terus memakai komputer", "skor": 1},
            {"kunci": "D", "teks": "Menghapus file secara sembarangan", "skor": 2},
            {"kunci": "E", "teks": "Memindahkan data ke komputer lain", "skor": 2},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Melaporkan ke pengelola TI mencegah penyebaran insiden. Menutup-nutupi memperparah dampak keamanan.",
    },
    # ---- profesionalisme (3) ----
    {
        "id": "DP-TKP074", "subtes": "TKP", "topik": "profesionalisme",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Anda telah menyelesaikan tugas, tetapi atasan meminta revisi yang menurut Anda tidak penting. Sikap paling tepat…",
        "opsi": [
            {"kunci": "A", "teks": "Menolak revisi", "skor": 1},
            {"kunci": "B", "teks": "Mengerjakan revisi dengan profesional", "skor": 5},
            {"kunci": "C", "teks": "Mengerjakan asal-asalan", "skor": 1},
            {"kunci": "D", "teks": "Menyalahkan atasan", "skor": 1},
            {"kunci": "E", "teks": "Menunda mengerjakan", "skor": 1},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Mengerjakan revisi dengan profesional menunjukkan kematangan sikap kerja meskipun berbeda pandangan.",
    },
    {
        "id": "DP-TKP075", "subtes": "TKP", "topik": "profesionalisme",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Anda dihadapkan pada dua tenggat yang sama-sama penting dan waktunya bersamaan. Sikap paling tepat…",
        "opsi": [
            {"kunci": "A", "teks": "Mengerjakan keduanya setengah-setengah", "skor": 2},
            {"kunci": "B", "teks": "Memprioritaskan berdasarkan urgensi dan berkoordinasi dengan atasan", "skor": 5},
            {"kunci": "C", "teks": "Mengabaikan salah satu", "skor": 1},
            {"kunci": "D", "teks": "Mengerjakan sendiri tanpa berkoordinasi", "skor": 3},
            {"kunci": "E", "teks": "Menyuruh rekan mengerjakan tanpa izin", "skor": 2},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Memprioritaskan dan berkoordinasi menyelesaikan bentrok tenggat secara bertanggung jawab. Bekerja sendiri tanpa koordinasi berisiko gagal total.",
    },
    {
        "id": "DP-TKP076", "subtes": "TKP", "topik": "profesionalisme",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Anda sering terlambat ke kantor karena jarak rumah yang jauh. Sikap paling tepat…",
        "opsi": [
            {"kunci": "A", "teks": "Meminta dispensasi terus-menerus", "skor": 2},
            {"kunci": "B", "teks": "Mengatur pola berangkat lebih awal dan menjaga konsistensi disiplin", "skor": 5},
            {"kunci": "C", "teks": "Membiarkan keterlambatan", "skor": 1},
            {"kunci": "D", "teks": "Menyalahkan kemacetan", "skor": 1},
            {"kunci": "E", "teks": "Pindah kerja", "skor": 1},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Mengatur waktu berangkat lebih awal menunjukkan disiplin dan profesionalisme. Menyalahkan faktor eksternal tidak menyelesaikan masalah.",
    },
    # ---- anti radikalisme (4) ----
    {
        "id": "DP-TKP077", "subtes": "TKP", "topik": "anti radikalisme",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Anda melihat unggahan di media sosial yang mengajak kebencian terhadap kelompok agama lain. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Membagikan untuk memberi tahu orang lain", "skor": 1},
            {"kunci": "B", "teks": "Melaporkan konten dan tidak meneruskan", "skor": 5},
            {"kunci": "C", "teks": "Mendukung isi unggahan", "skor": 1},
            {"kunci": "D", "teks": "Mengomentari dengan kebencian", "skor": 1},
            {"kunci": "E", "teks": "Mengabaikan sepenuhnya", "skor": 2},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Melaporkan konten kebencian menegakkan toleransi dan mencegah penyebaran radikalisme.",
    },
    {
        "id": "DP-TKP078", "subtes": "TKP", "topik": "anti radikalisme",
        "kesulitan": "mudah", "hp": 10,
        "pertanyaan": "Ada aliran yang mengajarkan penolakan terhadap Pancasila dan NKRI di lingkungan Anda. Sikap paling tepat…",
        "opsi": [
            {"kunci": "A", "teks": "Ikut serta karena penasaran", "skor": 1},
            {"kunci": "B", "teks": "Menolak dan melaporkan kegiatan yang melanggar dasar negara", "skor": 5},
            {"kunci": "C", "teks": "Diam karena takut", "skor": 2},
            {"kunci": "D", "teks": "Membiarkan karena bukan urusan Anda", "skor": 1},
            {"kunci": "E", "teks": "Mendukung sebagian ajarannya", "skor": 1},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Menolak dan melaporkan menunjukkan ketahanan terhadap paham yang bertentangan dengan Pancasila dan NKRI.",
    },
    {
        "id": "DP-TKP079", "subtes": "TKP", "topik": "anti radikalisme",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Rekan Anda kerap menyebarkan narasi yang memecah belah dan meragukan kebhinekaan. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Ikut menyebarkan", "skor": 1},
            {"kunci": "B", "teks": "Menolak dan meluruskan dengan santun", "skor": 5},
            {"kunci": "C", "teks": "Menghindari rekan tersebut", "skor": 2},
            {"kunci": "D", "teks": "Membiarkan", "skor": 1},
            {"kunci": "E", "teks": "Melaporkan langsung tanpa menegur", "skor": 3},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Meluruskan dengan santun menangkal narasi pemecah belah sekaligus menjaga relasi. Melaporkan langsung kurang memberi ruang perbaikan.",
    },
    {
        "id": "DP-TKP080", "subtes": "TKP", "topik": "anti radikalisme",
        "kesulitan": "sedang", "hp": 20,
        "pertanyaan": "Ada kelompok yang menawarkan bantuan dana dengan syarat mendukung paham tertentu. Sikap Anda…",
        "opsi": [
            {"kunci": "A", "teks": "Menerima demi kebutuhan", "skor": 1},
            {"kunci": "B", "teks": "Menolak karena syaratnya bertentangan dengan nilai kebangsaan", "skor": 5},
            {"kunci": "C", "teks": "Menerima sebagian", "skor": 1},
            {"kunci": "D", "teks": "Diam dan mempertimbangkan", "skor": 2},
            {"kunci": "E", "teks": "Menerima lalu tidak memenuhi syarat", "skor": 1},
        ],
        "kunci_jawaban": "B",
        "pembahasan": "Menolak tawaran bersyarat yang bertentangan dengan nilai kebangsaan menunjukkan integritas dan ketahanan terhadap radikalisme.",
    },
]

if __name__ == "__main__":
    import sys, os
    sys.path.insert(0, "/home/mada/projects/cpns-platform/soal/batch1a")
    from banklib import ROOT
    import json
    out = os.path.join(ROOT, "content", "cpns", "drill_batch1a_tkp.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(ITEMS, f, ensure_ascii=False, indent=1)
    print("wrote", out, len(ITEMS))
