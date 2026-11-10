#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Impor konten soal dari content/ ke bundle aplikasi (apps/web/data/).

Sumber (source of truth) konten baru ada di content/:
  drill_*.json  -> pool drill (battle & lantai menara)
  to2_*.json    -> Try Out #2 (TWK + TIU + TKP)

Skrip ini menggabungkan sumber menjadi bundel JSON yang diimpor oleh
apps/web/lib/questions.ts:
  apps/web/data/drill_pool.json    (semua drill, urut nama file)
  apps/web/data/tryout_02.json    (TO2 urut TWK -> TIU -> TKP)

Dijalankan otomatis sebelum `npm run build` (lihat package.json). Idempotent.

Pemeriksaan bawaan:
  - tiap file sumber JSON valid & berupa list
  - TO2 harus tepat 110 soal: TWK 30 / TIU 35 / TKP 45
  - id unik dalam bundel

Usage: python3 scripts/build_konten.py
"""
import json
import glob
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
DATA = os.path.join(ROOT, "apps", "web", "data")

SUB_ORDER = ["TWK", "TIU", "TKP"]


def load_list(path):
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, list):
        sys.exit(f"{path}: bukan list JSON")
    return data


def main():
    os.makedirs(DATA, exist_ok=True)

    # ---- drill pool -----------------------------------------------------
    drill_files = sorted(glob.glob(os.path.join(CONTENT, "drill_*.json")))
    if not drill_files:
        sys.exit("tidak ada file drill_*.json di content/")
    drill = []
    for p in drill_files:
        drill.extend(load_list(p))
    drill_ids = {q.get("id") for q in drill}
    if len(drill_ids) != len(drill):
        sys.exit("id duplikat dalam bundel drill")
    drill_path = os.path.join(DATA, "drill_pool.json")
    with open(drill_path, "w", encoding="utf-8") as f:
        json.dump(drill, f, ensure_ascii=False, indent=1)

    # ---- Try Out #2 ------------------------------------------------------
    to2_files = [os.path.join(CONTENT, "to2_twk.json"),
                 os.path.join(CONTENT, "to2_tiu.json"),
                 os.path.join(CONTENT, "to2_tkp.json")]
    for p in to2_files:
        if not os.path.exists(p):
            sys.exit(f"kurang file TO2: {p}")
    to2 = []
    for p in to2_files:
        to2.extend(load_list(p))
    counts = {s: sum(1 for q in to2 if q.get("subtes") == s) for s in SUB_ORDER}
    if len(to2) != 110 or counts != {"TWK": 30, "TIU": 35, "TKP": 45}:
        sys.exit(f"TO2 harus 30/35/45 total 110, dapat {counts} total {len(to2)}")
    if len({q.get("id") for q in to2}) != len(to2):
        sys.exit("id duplikat dalam bundel TO2")
    to2_path = os.path.join(DATA, "tryout_02.json")
    with open(to2_path, "w", encoding="utf-8") as f:
        json.dump(to2, f, ensure_ascii=False, indent=1)

    tot_drill = {s: sum(1 for q in drill if q.get("subtes") == s) for s in SUB_ORDER}
    print(f"drill_pool.json : {len(drill)} soal {tot_drill}")
    print(f"tryout_02.json  : {len(to2)} soal {counts}")
    print("build_konten OK")


if __name__ == "__main__":
    main()
