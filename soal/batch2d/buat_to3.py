# -*- coding: utf-8 -*-
"""Generator Try Out UTBK #3 (batch2 2d): soal/batch2d/to3_*.py -> content/utbk/to3_{subtes}.json.

Komposisi mengikuti spec UTBK (sama dengan Try Out #1/#2):
PU 30, PPU 20, PBM 20, PK 15, LBI 30, LBIng 20, PM 20 = 155 soal.
Id pola T3-{subtes}{nn}, hp=10, opsi A-E urut, skor kunci 5 dan lainnya 0.
Jalankan dari root repo: python3 soal/batch2d/buat_to3.py
Lalu bundel shared dibangun scripts/build_konten.py.
"""
import importlib.util
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
SUBTES = [("PU", "to3_pu.py", 30), ("PPU", "to3_ppu.py", 20), ("PBM", "to3_pbm.py", 20),
          ("PK", "to3_pk.py", 15), ("LBI", "to3_lbi.py", 30), ("LBIng", "to3_lbing.py", 20),
          ("PM", "to3_pm.py", 20)]
KUNCI = "ABCDE"


def load_items(fname):
    spec = importlib.util.spec_from_file_location(fname[:-3], os.path.join(HERE, fname))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.ITEMS


def main():
    total = 0
    for subtes, fname, expected in SUBTES:
        items = load_items(fname)
        if len(items) != expected:
            sys.exit(f"{subtes}: {len(items)} soal, harus {expected}")
        soal = []
        for i, (topik, kesulitan, pertanyaan, opsi, kunci_idx, pembahasan) in enumerate(items, 1):
            if len(opsi) != 5 or not 0 <= kunci_idx < 5:
                sys.exit(f"{subtes}{i:02d}: opsi/kunci tidak valid")
            soal.append({
                "id": f"T3-{subtes}{i:02d}",
                "subtes": subtes,
                "topik": topik,
                "kesulitan": kesulitan,
                "hp": 10,
                "pertanyaan": pertanyaan,
                "opsi": [{"kunci": KUNCI[j], "teks": teks, "skor": 5 if j == kunci_idx else 0}
                         for j, teks in enumerate(opsi)],
                "kunci_jawaban": KUNCI[kunci_idx],
                "pembahasan": pembahasan,
            })
        path = os.path.join(ROOT, "content", "utbk", f"to3_{subtes}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(soal, f, ensure_ascii=False, indent=1)
            f.write("\n")
        total += len(soal)
        print(f"{path}: {len(soal)} soal")
    print(f"Try Out UTBK #3: {total} soal")


if __name__ == "__main__":
    main()

