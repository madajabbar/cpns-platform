#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Bangun shared/questions/tryout_04.json dari sumber soal/batch2b/to4_*.py.

Try Out CPNS #4: 110 soal original kisi-kisi KepmenPANRB 321/2024
(TWK 30 / TIU 35 / TKP 45). Deterministik: kunci jawaban seimbang persis
per subtes (TWK 6, TIU 7, TKP 9 untuk tiap huruf A-E), urutan pengecoh
diacak dengan seed tetap per soal, opsi tampil urut A-E.

Usage: python3 soal/batch2b/buat_to4.py
"""
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)

import to4_tiu  # noqa: E402
import to4_tkp  # noqa: E402
import to4_twk  # noqa: E402

LETTERS = ["A", "B", "C", "D", "E"]
HP = {"mudah": 10, "sedang": 20, "sulit": 35}
SETS = [("TWK", to4_twk.ITEMS, 30), ("TIU", to4_tiu.ITEMS, 35), ("TKP", to4_tkp.ITEMS, 45)]


def jadwal_kunci(n, seed):
    """Huruf kunci seimbang persis, tanpa rentetan huruf sama > 2."""
    base = (LETTERS * (n // 5 + 1))[:n]
    for s in range(seed, seed + 1000):
        seq = base[:]
        random.Random(s).shuffle(seq)
        if all(not (seq[i] == seq[i - 1] == seq[i - 2]) for i in range(2, n)):
            return seq
    raise RuntimeError("jadwal kunci tidak ditemukan")


def susun_opsi(subtes, idx, opsi_skor, target):
    """Tempatkan opsi skor 5 di huruf target; sisanya diacak deterministik."""
    benar = [o for o in opsi_skor if o[0] == 5]
    lain = [o for o in opsi_skor if o[0] != 5]
    assert len(benar) == 1 and len(lain) == 4, (subtes, idx)
    random.Random(f"TO4-{subtes}{idx:02d}").shuffle(lain)
    hasil = []
    it = iter(lain)
    for huruf in LETTERS:
        skor, teks = benar[0] if huruf == target else next(it)
        hasil.append({"kunci": huruf, "teks": teks, "skor": skor})
    return hasil


def main():
    soal = []
    for si, (subtes, items, n) in enumerate(SETS):
        assert len(items) == n, f"{subtes}: {len(items)} != {n}"
        jadwal = jadwal_kunci(n, 20261219 + si)
        for i, (topik, kesulitan, pertanyaan, opsi, pembahasan) in enumerate(items, 1):
            if subtes == "TKP":
                opsi_skor = [(skor, teks) for skor, teks in opsi]
                assert sorted(s for s, _ in opsi_skor) == [1, 2, 3, 4, 5], (subtes, i)
            else:
                # Sumber non-TKP: opsi pertama adalah jawaban benar.
                opsi_skor = [(5, opsi[0])] + [(0, teks) for teks in opsi[1:]]
                assert len(opsi_skor) == 5, (subtes, i)
            target = jadwal[i - 1]
            soal.append({
                "id": f"TO4-{subtes}{i:02d}",
                "subtes": subtes,
                "topik": topik,
                "kesulitan": kesulitan,
                "hp": HP[kesulitan],
                "pertanyaan": pertanyaan,
                "opsi": susun_opsi(subtes, i, opsi_skor, target),
                "kunci_jawaban": target,
                "pembahasan": pembahasan,
            })
    out = os.path.join(ROOT, "shared", "questions", "tryout_04.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(soal, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"tryout_04.json: {len(soal)} soal -> {out}")


if __name__ == "__main__":
    main()
