#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Verifikasi Try Out CPNS #4 (shared/questions/tryout_04.json).

Memeriksa: jumlah per subtes/topik/kesulitan, skema, hp, tangga skor
(non-TKP 5/0, TKP 1-5 unik), distribusi kunci seimbang, id unik global,
nol pertanyaan identik dengan bank lama maupun antar soal baru, dan
hitung ulang kunci soal hitungan TIU secara independen.

Usage: python3 soal/batch2b/cek_to4.py   (exit 1 bila ada kegagalan)
"""
import collections
import glob
import json
import math
import os
import re
import sys
from fractions import Fraction

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
gagal = []


def cek(ok, pesan):
    print(("OK  " if ok else "GAGAL ") + pesan)
    if not ok:
        gagal.append(pesan)


def norm(s):
    return re.sub(r"\s+", " ", s.strip().lower())


to4 = json.load(open(os.path.join(ROOT, "shared/questions/tryout_04.json"), encoding="utf-8"))

cek(len(to4) == 110, f"total 110 soal (aktual {len(to4)})")
per_sub = collections.Counter(q["subtes"] for q in to4)
cek(per_sub == {"TWK": 30, "TIU": 35, "TKP": 45}, f"per subtes TWK30/TIU35/TKP45 (aktual {dict(per_sub)})")

topik_harap = {
    "TWK": {"nasionalisme": 6, "integritas": 6, "bela negara": 6, "pilar negara": 8, "bahasa negara": 4},
    "TIU": {"verbal - analogi": 4, "verbal - silogisme": 3, "verbal - analitis": 3,
            "numerik - berhitung": 4, "numerik - deret angka": 4,
            "numerik - perbandingan kuantitatif": 3, "numerik - soal cerita": 3,
            "figural - analogi gambar": 4, "figural - ketidaksamaan": 4, "figural - serial": 3},
    "TKP": {"pelayanan publik": 8, "jejaring kerja": 8, "sosial budaya": 8,
            "teknologi informasi dan komunikasi": 7, "profesionalisme": 7, "anti-radikalisme": 7},
}
for sub, harap in topik_harap.items():
    aktual = dict(collections.Counter(q["topik"] for q in to4 if q["subtes"] == sub))
    cek(aktual == harap, f"topik {sub} seimbang kisi-kisi (aktual {aktual})")

sulit_harap = {"TWK": {"mudah": 9, "sedang": 15, "sulit": 6},
               "TIU": {"mudah": 11, "sedang": 17, "sulit": 7},
               "TKP": {"mudah": 15, "sedang": 20, "sulit": 10}}
for sub, harap in sulit_harap.items():
    aktual = dict(collections.Counter(q["kesulitan"] for q in to4 if q["subtes"] == sub))
    cek(aktual == harap, f"kesulitan {sub} (aktual {aktual})")

hp_pola = {"mudah": 10, "sedang": 20, "sulit": 35}
rusak = []
for q in to4:
    if q["hp"] != hp_pola[q["kesulitan"]]:
        rusak.append(f"{q['id']} hp")
    if [o["kunci"] for o in q["opsi"]] != list("ABCDE"):
        rusak.append(f"{q['id']} urutan opsi")
    if len({norm(o["teks"]) for o in q["opsi"]}) != 5:
        rusak.append(f"{q['id']} teks opsi duplikat")
    skor = sorted(o["skor"] for o in q["opsi"])
    if q["subtes"] == "TKP" and skor != [1, 2, 3, 4, 5]:
        rusak.append(f"{q['id']} tangga TKP {skor}")
    if q["subtes"] != "TKP" and skor != [0, 0, 0, 0, 5]:
        rusak.append(f"{q['id']} skor non-TKP {skor}")
    lima = [o["kunci"] for o in q["opsi"] if o["skor"] == 5]
    if lima != [q["kunci_jawaban"]]:
        rusak.append(f"{q['id']} kunci != skor5")
    if len(q["pembahasan"].strip()) < 40:
        rusak.append(f"{q['id']} pembahasan terlalu pendek")
cek(not rusak, f"skema/hp/tangga skor/kunci/pembahasan (rusak: {rusak})")

for sub, per_huruf in [("TWK", 6), ("TIU", 7), ("TKP", 9)]:
    dist = collections.Counter(q["kunci_jawaban"] for q in to4 if q["subtes"] == sub)
    cek(all(dist[h] == per_huruf for h in "ABCDE"),
        f"distribusi kunci {sub} {per_huruf}/huruf (aktual {dict(sorted(dist.items()))})")
dist_all = collections.Counter(q["kunci_jawaban"] for q in to4)
cek(all(dist_all[h] == 22 for h in "ABCDE"),
    f"distribusi kunci total 22/huruf (aktual {dict(sorted(dist_all.items()))})")

# Id unik global + nol pertanyaan identik vs seluruh bank lama.
bank_lama = []
for path in sorted(glob.glob(os.path.join(ROOT, "shared/questions/*.json"))
                   + glob.glob(os.path.join(ROOT, "soal/*.json"))):
    if path.endswith("tryout_04.json"):
        continue
    data = json.load(open(path, encoding="utf-8"))
    if isinstance(data, list):
        bank_lama += [(os.path.basename(path), q) for q in data if isinstance(q, dict) and "id" in q]
id_lama = {q["id"] for _, q in bank_lama}
cek(not ({q["id"] for q in to4} & id_lama), "id TO4 unik global (tidak bentrok bank lama)")
cek(len({q["id"] for q in to4}) == 110, "id TO4 unik antar soal baru")

stem_lama = {norm(q.get("pertanyaan", "")) for _, q in bank_lama}
duplikat_lama = [q["id"] for q in to4 if norm(q["pertanyaan"]) in stem_lama]
cek(not duplikat_lama, f"nol stem identik dengan bank lama (duplikat: {duplikat_lama})")
stem_baru = [norm(q["pertanyaan"]) for q in to4]
cek(len(set(stem_baru)) == 110, "nol stem identik antar soal TO4")

# Hitung ulang kunci hitungan TIU secara independen dari teks pembahasan.
by_id = {q["id"]: q for q in to4}


def teks_kunci(qid):
    q = by_id[qid]
    return next(o["teks"] for o in q["opsi"] if o["kunci"] == q["kunci_jawaban"])


def fmt_frac(fr):
    return str(fr.numerator) if fr.denominator == 1 else f"{fr.numerator}/{fr.denominator}"


hitung = {
    "TO4-TIU11": str(int(Fraction(15, 100) * 320)),                       # 15% x 320
    "TO4-TIU12": fmt_frac(Fraction(5, 6) - Fraction(1, 3) + Fraction(1, 4)),
    "TO4-TIU13": str(int(math.isqrt(169)) + 2**5 - 3**3),
    "TO4-TIU14": str(int((Fraction(7, 8) - Fraction(3, 4)) * 64 + Fraction(15, 100) * 200)),
    "TO4-TIU15": str(19 + 4),
    "TO4-TIU16": str(30 + 12),
    "TO4-TIU17": str(3 // 3),
    "TO4-TIU18": str(79 * 2 + 1),
    "TO4-TIU22": f"{int(60 * Fraction(5, 2))} km",
    "TO4-TIU23": f"{int(1 / (Fraction(1, 6) + Fraction(1, 12)))} hari",
    "TO4-TIU24": "Rp" + f"{int(500000 * Fraction(80, 100) * Fraction(90, 100)):,}".replace(",", "."),
}
for qid, harap in hitung.items():
    cek(teks_kunci(qid) == harap, f"hitung ulang {qid}: kunci '{teks_kunci(qid)}' == {harap}")

# Perbandingan kuantitatif dihitung ulang dari nilai P/Q/x/y.
p19, q19 = Fraction(3, 5), Fraction(65, 100)
cek(teks_kunci("TO4-TIU19") == ("P < Q" if p19 < q19 else "P > Q"), "hitung ulang TO4-TIU19 perbandingan")
x20, y20 = Fraction(20 - 6, 2), 3**2 - 1
cek(teks_kunci("TO4-TIU20") == ("x < y" if x20 < y20 else "x > y"), "hitung ulang TO4-TIU20 perbandingan")
p21, q21 = Fraction(45, 100) * 180, Fraction(2, 3) * 120
cek(teks_kunci("TO4-TIU21") == ("P > Q" if p21 > q21 else "P < Q"), "hitung ulang TO4-TIU21 perbandingan")

print(f"\n{'SEMUA LOLOS' if not gagal else f'{len(gagal)} KEGAGALAN'}")
sys.exit(1 if gagal else 0)
