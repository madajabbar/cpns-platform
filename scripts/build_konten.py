#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Impor konten soal dari content/<track>/ ke bundle aplikasi (apps/web/data/).

Sumber (source of truth) konten di-namespace per track (Dunia/Materi):
  content/cpns/drill_*.json  -> pool drill cpns (TWK/TIU/TKP)
  content/cpns/to2_*.json    -> Try Out #2 cpns (TWK+TIU+TKP)
  content/utbk/drill_*.json  -> pool drill utbk (7 subtes resmi)
  content/utbk/to_*.json     -> Try Out UTBK #1 (7 subtes, jumlah resmi)
  content/utbk/to3_*.json    -> Try Out UTBK #3 (7 subtes, jumlah resmi)
  content/utbk/spec.json     -> spesifikasi subtes utbk (jumlah & durasi)

Daftar track tunggal dibaca dari shared/tracks.json. Untuk tiap track live,
skrip menggabungkan sumber menjadi bundel JSON yang diimpor apps/web/lib/questions.ts:
  apps/web/data/drill_pool.json      (cpns, semua drill)
  apps/web/data/tryout_02.json       (cpns TO2 urut TWK->TIU->TKP)
  apps/web/data/utbk_drill_pool.json (utbk, semua drill)
  apps/web/data/utbk_tryout_01.json  (utbk TO#1 urut subtes resmi)
  apps/web/data/utbk_spec.json       (spesifikasi subtes utbk)

Output web TIDAK mengubah bentuk dr cpns (nama file & struktur sama).
Dijalankan otomatis sebelum `npm run build`. Idempotent.

Pemeriksaan bawaan:
  - tiap file sumber JSON valid & berupa list
  - cpns TO2 harus tepat 110 soal: TWK 30 / TIU 35 / TKP 45
  - utbk drill >= 20 soal per subtes; TO#1 cocok spec (jumlah per subtes)
  - id unik dalam bundel; drill & TO utbk tidak tumpang tindih
  - slug track yang diproses hanya dari manifest

Usage: python3 scripts/build_konten.py
"""
import json
import glob
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
DATA = os.path.join(ROOT, "apps", "web", "data")
# Bundel soal pertempuran disajikan SERVER-side (auth + gerbang kuota/entitlement),
# sehingga TIDAK ikut terkirim ke browser. Bukan lagi output web.
SHARED_Q = os.path.join(ROOT, "shared", "questions")
MANIFEST = os.path.join(ROOT, "shared", "tracks.json")

CPNS_SUB_ORDER = ["TWK", "TIU", "TKP"]


def load_tracks():
    if not os.path.exists(MANIFEST):
        sys.exit(f"manifest track tidak ada: {MANIFEST}")
    with open(MANIFEST, encoding="utf-8") as f:
        manifest = json.load(f)
    default = manifest.get("default")
    tracks = manifest.get("tracks", [])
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


def dump(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)


def ensure_unique(questions, label):
    ids = [q.get("id") for q in questions]
    if len(set(ids)) != len(ids):
        sys.exit(f"id duplikat dalam bundel {label}")


def count_by(questions, field):
    out = {}
    for q in questions:
        out[q.get(field)] = out.get(q.get(field), 0) + 1
    return out


def build_cpns():
    tdir = os.path.join(CONTENT, "cpns")

    drill_files = sorted(glob.glob(os.path.join(tdir, "drill_*.json")))
    if not drill_files:
        sys.exit(f"tidak ada file drill_*.json di {tdir}")
    drill = []
    for p in drill_files:
        drill.extend(load_list(p))
    ensure_unique(drill, "drill cpns")
    drill_path = os.path.join(SHARED_Q, "drill_pool.json")
    dump(drill_path, drill)

    to2_files = [os.path.join(tdir, "to2_twk.json"),
                 os.path.join(tdir, "to2_tiu.json"),
                 os.path.join(tdir, "to2_tkp.json")]
    for p in to2_files:
        if not os.path.exists(p):
            sys.exit(f"kurang file TO2: {p}")
    to2 = []
    for p in to2_files:
        to2.extend(load_list(p))
    counts = {s: sum(1 for q in to2 if q.get("subtes") == s) for s in CPNS_SUB_ORDER}
    if len(to2) != 110 or counts != {"TWK": 30, "TIU": 35, "TKP": 45}:
        sys.exit(f"TO2 harus 30/35/45 total 110, dapat {counts} total {len(to2)}")
    ensure_unique(to2, "TO2 cpns")
    dump(os.path.join(SHARED_Q, "tryout_02.json"), to2)

    tot_drill = {s: sum(1 for q in drill if q.get("subtes") == s) for s in CPNS_SUB_ORDER}
    return len(drill), tot_drill, counts


def build_utbk():
    tdir = os.path.join(CONTENT, "utbk")
    spec_path = os.path.join(tdir, "spec.json")
    if not os.path.exists(spec_path):
        sys.exit(f"kurang spec utbk: {spec_path}")
    with open(spec_path, encoding="utf-8") as f:
        spec = json.load(f)
    subtes = spec.get("subtes", [])
    sub_slugs = [s.get("slug") for s in subtes]
    expected = {s.get("slug"): s.get("jumlah") for s in subtes}

    drill_files = sorted(glob.glob(os.path.join(tdir, "drill_*.json")))
    if not drill_files:
        sys.exit(f"tidak ada file drill_*.json di {tdir}")
    drill = []
    for p in drill_files:
        drill.extend(load_list(p))
    ensure_unique(drill, "drill utbk")

    to_files = [os.path.join(tdir, f"to_{sl}.json") for sl in sub_slugs]
    for p in to_files:
        if not os.path.exists(p):
            sys.exit(f"kurang file TO utbk: {p}")
    to = []
    for p in to_files:
        to.extend(load_list(p))
    counts = count_by(to, "subtes")
    if counts != expected:
        sys.exit(f"TO utbk #1 tidak cocok spec: dapat {counts}, harus {expected}")
    ensure_unique(to, "TO utbk")

    overlap = set(q.get("id") for q in drill) & set(q.get("id") for q in to)
    if overlap:
        sys.exit(f"tumpang tindih drill & TO utbk: {sorted(overlap)}")

    # min 20 soal drill per subtes
    drill_counts = count_by(drill, "subtes")
    below = {k: v for k, v in drill_counts.items() if v < 20}
    if below:
        sys.exit(f"drill utbk kurang dari 20 soal per subtes: {below}")

    dump(os.path.join(SHARED_Q, "utbk_drill_pool.json"), drill)
    dump(os.path.join(SHARED_Q, "utbk_tryout_01.json"), to)
    dump(os.path.join(DATA, "utbk_spec.json"), spec)

    # Try Out UTBK #2 (id T2-*) — sumber to2_{sl}.json, jumlah sama dgn #1.
    to2_files = [os.path.join(tdir, f"to2_{sl}.json") for sl in sub_slugs]
    for p in to2_files:
        if not os.path.exists(p):
            sys.exit(f"kurang file TO2 utbk: {p}")
    to2 = []
    for p in to2_files:
        to2.extend(load_list(p))
    counts2 = count_by(to2, "subtes")
    if counts2 != expected:
        sys.exit(f"TO utbk #2 tidak cocok spec: dapat {counts2}, harus {expected}")
    ensure_unique(to2, "TO utbk #2")
    overlap2 = set(q.get("id") for q in to) & set(q.get("id") for q in to2)
    if overlap2:
        sys.exit(f"tumpang tindih TO utbk #1/#2: {sorted(overlap2)}")
    dump(os.path.join(SHARED_Q, "utbk_tryout_02.json"), to2)

    # Try Out UTBK #3 (id T3-*) — sumber to3_{sl}.json, jumlah sama dgn #1/#2.
    to3_files = [os.path.join(tdir, f"to3_{sl}.json") for sl in sub_slugs]
    for p in to3_files:
        if not os.path.exists(p):
            sys.exit(f"kurang file TO3 utbk: {p}")
    to3 = []
    for p in to3_files:
        to3.extend(load_list(p))
    counts3 = count_by(to3, "subtes")
    if counts3 != expected:
        sys.exit(f"TO utbk #3 tidak cocok spec: dapat {counts3}, harus {expected}")
    ensure_unique(to3, "TO utbk #3")
    overlap3 = (set(q.get("id") for q in drill) | set(q.get("id") for q in to)
                | set(q.get("id") for q in to2)) & set(q.get("id") for q in to3)
    if overlap3:
        sys.exit(f"tumpang tindih TO utbk #3 dgn drill/#1/#2: {sorted(overlap3)}")
    dump(os.path.join(SHARED_Q, "utbk_tryout_03.json"), to3)

    return len(drill), drill_counts, counts, counts2, counts3


def main():
    os.makedirs(DATA, exist_ok=True)
    os.makedirs(SHARED_Q, exist_ok=True)
    default, tracks = load_tracks()
    if "cpns" in tracks:
        n_drill, tot_drill, counts = build_cpns()
        print(f"[cpns] drill_pool.json : {n_drill} soal {tot_drill}")
        print(f"[cpns] tryout_02.json  : {sum(counts.values())} soal {counts}")
    if "utbk" in tracks:
        n_drill, tot_drill, counts, counts2, counts3 = build_utbk()
        print(f"[utbk] utbk_drill_pool.json : {n_drill} soal {tot_drill}")
        print(f"[utbk] utbk_tryout_01.json  : {sum(counts.values())} soal {counts}")
        print(f"[utbk] utbk_tryout_02.json  : {sum(counts2.values())} soal {counts2}")
        print(f"[utbk] utbk_tryout_03.json  : {sum(counts3.values())} soal {counts3}")
    print(f"build_konten OK (default track={default})")


if __name__ == "__main__":
    main()
