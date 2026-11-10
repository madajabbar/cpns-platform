#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Impor konten soal dari content/<track>/ ke bundle aplikasi (apps/web/data/).

Sumber (source of truth) konten di-namespace per track (Dunia/Materi):
  content/<track>/drill_*.json  -> pool drill (battle & lantai menara)
  content/<track>/to2_*.json    -> Try Out #2 (TWK + TIU + TKP)

Daftar track tunggal dibaca dari shared/tracks.json (satu tempat; API & web
memakai nilai yang sama). Untuk setiap track terdaftar, skrip menggabungkan
sumber menjadi bundel JSON yang diimpor oleh apps/web/lib/questions.ts
(web memuat pool track 'cpns' secara eksplisit):
  apps/web/data/drill_pool.json    (semua drill, urut nama file)
  apps/web/data/tryout_02.json    (TO2 urut TWK -> TIU -> TKP)

Output akhir untuk web TIDAK berubah bentuknya (nama & struktur file sama).

Dijalankan otomatis sebelum `npm run build` (lihat package.json). Idempotent.

Pemeriksaan bawaan:
  - tiap file sumber JSON valid & berupa list
  - TO2 harus tepat 110 soal: TWK 30 / TIU 35 / TKP 45
  - id unik dalam bundel
  - slug track yang diproses hanya dari manifest (bukan tebakan)

Usage: python3 scripts/build_konten.py
"""
import json
import glob
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
DATA = os.path.join(ROOT, "apps", "web", "data")
MANIFEST = os.path.join(ROOT, "shared", "tracks.json")

SUB_ORDER = ["TWK", "TIU", "TKP"]


def load_tracks():
    if not os.path.exists(MANIFEST):
        sys.exit(f"manifest track tidak ada: {MANIFEST}")
    with open(MANIFEST, encoding="utf-8") as f:
        manifest = json.load(f)
    default = manifest.get("default")
    tracks = manifest.get("tracks", [])
    # tracks adalah list objek {slug,...}; hanya track berstatus "live"
    # yang punya folder konten & ikut dibundel.
    if not isinstance(tracks, list) or not tracks:
        sys.exit("manifest track invalid: shared/tracks.json")
    live = [t.get("slug") for t in tracks
            if isinstance(t, dict) and t.get("status") == "live"]
    if not live or default not in live:
        sys.exit("manifest track invalid: shared/tracks.json")
    return default, live


def load_list(path):
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, list):
        sys.exit(f"{path}: bukan list JSON")
    return data


def build_track(track):
    tdir = os.path.join(CONTENT, track)
    if not os.path.isdir(tdir):
        sys.exit(f"folder konten track tidak ada: {tdir}")

    # ---- drill pool -----------------------------------------------------
    drill_files = sorted(glob.glob(os.path.join(tdir, "drill_*.json")))
    if not drill_files:
        sys.exit(f"tidak ada file drill_*.json di {tdir}")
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
    to2_files = [os.path.join(tdir, "to2_twk.json"),
                 os.path.join(tdir, "to2_tiu.json"),
                 os.path.join(tdir, "to2_tkp.json")]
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
    return len(drill), tot_drill, counts


def main():
    os.makedirs(DATA, exist_ok=True)
    default, tracks = load_tracks()
    for track in tracks:
        n_drill, tot_drill, counts = build_track(track)
        print(f"[{track}] drill_pool.json : {n_drill} soal {tot_drill}")
        print(f"[{track}] tryout_02.json  : {sum(counts.values())} soal {counts}")
    print(f"build_konten OK (default track={default})")


if __name__ == "__main__":
    main()
