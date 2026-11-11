#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Validator Batch 1b — UTBK Try Out #2 + Drill +70.

Pemeriksaan:
  1. Skema penuh per item: field wajib, 5 opsi A-E unik, tepat satu skor 5,
     kunci_jawaban cocok, hp==10, subtes di {PU,PPU,PBM,PK,LBI,LBIng,PM},
     kesulitan di {mudah,sedang,sulit}, topik non-kosong.
  2. Id unik dalam file & lintas file batch 1b.
  3. Hitung per subtes vs target: TO2 155 (30/20/20/15/30/20/20),
     drill +70 (10 per subtes).
  4. Duplikat teks pertanyaan anti seluruh bank (shared/questions/*.json +
     apps/web/data/seed_questions_v1.json + semua berkas content/utbk baru).
  5. Sebaran kunci global (untuk laporan).
Returncode 0 bila semua lolos.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UTBK_SUB = {"PU", "PPU", "PBM", "PK", "LBI", "LBIng", "PM"}
KES_VALID = {"mudah", "sedang", "sulit"}
LETTERS = "ABCDE"

# target distribusi
TO2_TARGET = {"PU": 30, "PPU": 20, "PBM": 20, "PK": 15,
              "LBI": 30, "LBIng": 20, "PM": 20}
DRILL_ADD = 10

NEW_FILES = [
    "content/utbk/to2_PU.json", "content/utbk/to2_PPU.json",
    "content/utbk/to2_PBM.json", "content/utbk/to2_PK.json",
    "content/utbk/to2_LBI.json", "content/utbk/to2_LBIng.json",
    "content/utbk/to2_PM.json",
    "content/utbk/drill_batch1b_PU.json",
    "content/utbk/drill_batch1b_PPU.json",
    "content/utbk/drill_batch1b_PBM.json",
    "content/utbk/drill_batch1b_PK.json",
    "content/utbk/drill_batch1b_LBI.json",
    "content/utbk/drill_batch1b_LBIng.json",
    "content/utbk/drill_batch1b_PM.json",
]

BANK_FILES = [
    "shared/questions/utbk_tryout_01.json",
    "shared/questions/utbk_drill_pool.json",
    "shared/questions/tryout_01.json",
    "shared/questions/tryout_02.json",
    "shared/questions/tryout_03.json",
    "shared/questions/drill_pool.json",
    "apps/web/data/seed_questions_v1.json",
]


def norm(s):
    return re.sub(r"\s+", " ", s or "").strip().lower()


def load(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return json.load(f)


def check_schema(items, path):
    errs = []
    for q in items:
        tag = q.get("id", "(tanpa id)")
        for fld in ("id", "subtes", "topik", "kesulitan", "hp",
                    "pertanyaan", "opsi", "kunci_jawaban", "pembahasan"):
            if fld not in q:
                errs.append(f"{path}: {tag}: field wajib '{fld}' tidak ada")
        if q.get("subtes") not in UTBK_SUB:
            errs.append(f"{path}: {tag}: subtes tak dikenal '{q.get('subtes')}'")
        if q.get("kesulitan") not in KES_VALID:
            errs.append(f"{path}: {tag}: kesulitan tak dikenal '{q.get('kesulitan')}'")
        if q.get("hp") != 10:
            errs.append(f"{path}: {tag}: hp harus 10, dapat '{q.get('hp')}'")
        if not (isinstance(q.get("pertanyaan"), str) and q["pertanyaan"].strip()):
            errs.append(f"{path}: {tag}: pertanyaan kosong")
        if not (isinstance(q.get("pembahasan"), str) and q["pembahasan"].strip()):
            errs.append(f"{path}: {tag}: pembahasan kosong")
        opsi = q.get("opsi")
        if not isinstance(opsi, list) or len(opsi) != 5:
            errs.append(f"{path}: {tag}: opsi harus 5, dapat {opsi and len(opsi)}")
            continue
        letters = []
        for o in opsi:
            if not isinstance(o, dict) or o.get("kunci") not in LETTERS:
                errs.append(f"{path}: {tag}: elemen opsi tidak valid")
                continue
            letters.append(o["kunci"])
            if not (isinstance(o.get("teks"), str) and o["teks"].strip()):
                errs.append(f"{path}: {tag}: teks opsi {o['kunci']} kosong")
        if sorted(letters) != list(LETTERS):
            errs.append(f"{path}: {tag}: kunci opsi harus A-E unik -> {sorted(letters)}")
            continue
        scores = [o.get("skor") for o in opsi]
        if sorted(scores) != [0, 0, 0, 0, 5]:
            errs.append(f"{path}: {tag}: skor harus tepat satu 5 sisanya 0 -> {sorted(scores)}")
        if q.get("kunci_jawaban") not in LETTERS or \
                q["kunci_jawaban"] not in letters:
            errs.append(f"{path}: {tag}: kunci_jawaban '{q.get('kunci_jawaban')}' tidak cocok")
    return errs


def main():
    total_err = 0

    # ---- muat semua berkas baru ----
    new_items = {}
    for p in NEW_FILES:
        full = os.path.join(ROOT, p)
        if not os.path.exists(full):
            print(f"{p}: MISSING")
            total_err += 1
            continue
        data = load(p)
        if not isinstance(data, list):
            print(f"{p}: akar bukan array")
            total_err += 1
            continue
        new_items[p] = data
        errs = check_schema(data, p)
        if errs:
            print(f"== {p}: {len(errs)} error skema ==")
            for e in errs:
                print("  -", e)
            total_err += len(errs)

    # ---- id unik dalam & lintas file ----
    seen_ids = {}
    for p, data in new_items.items():
        for q in data:
            qid = q.get("id")
            if not qid:
                continue
            if qid in seen_ids:
                print(f"{p}: id duplikat '{qid}' (juga di {seen_ids[qid]})")
                total_err += 1
            else:
                seen_ids[qid] = p

    # ---- hitung per subtes & target ----
    to2 = {}
    drill_new = {}
    for p, data in new_items.items():
        if "to2_" in os.path.basename(p):
            bucket = to2
        else:
            bucket = drill_new
        for q in data:
            bucket[q["subtes"]] = bucket.get(q["subtes"], 0) + 1

    print("\n[TO2 counts]")
    to2_total = 0
    for s in ["PU", "PPU", "PBM", "PK", "LBI", "LBIng", "PM"]:
        got = to2.get(s, 0)
        to2_total += got
        mark = "OK" if got == TO2_TARGET[s] else f"!= target {TO2_TARGET[s]}"
        print(f"  {s}: {got} {mark}")
        if got != TO2_TARGET[s]:
            total_err += 1
    print(f"  TOTAL: {to2_total} (target 155)")
    if to2_total != 155:
        total_err += 1

    print("\n[Drill +70 counts]")
    drill_total = 0
    for s in ["PU", "PPU", "PBM", "PK", "LBI", "LBIng", "PM"]:
        got = drill_new.get(s, 0)
        drill_total += got
        mark = "OK" if got == DRILL_ADD else f"!= target {DRILL_ADD}"
        print(f"  {s}: {got} {mark}")
        if got != DRILL_ADD:
            total_err += 1
    print(f"  TOTAL: {drill_total} (target 70)")
    if drill_total != 70:
        total_err += 1

    # ---- duplikat teks pertanyaan vs seluruh bank ----
    print("\n[Duplikat teks pertanyaan]")
    bank_stems = {}
    for p in BANK_FILES:
        full = os.path.join(ROOT, p)
        if not os.path.exists(full):
            continue
        for q in load(p):
            stem = norm(q.get("pertanyaan"))
            if stem:
                bank_stems[stem] = p
    dup_found = 0
    for p, data in new_items.items():
        file_stems = {}
        for q in data:
            stem = norm(q.get("pertanyaan"))
            if not stem:
                continue
            if stem in bank_stems:
                print(f"  DUP vs bank: {p} {q.get('id')} == {bank_stems[stem]} :: {stem[:60]}…")
                dup_found += 1
                total_err += 1
            elif stem in file_stems:
                print(f"  DUP intra-file: {p} {q.get('id')} == {file_stems[stem]} :: {stem[:60]}…")
                dup_found += 1
                total_err += 1
            else:
                file_stems[stem] = q.get("id")
    print(f"  duplikat ditemukan: {dup_found}")

    # ---- sebaran kunci ----
    print("\n[Sebaran kunci global batch 1b]")
    from collections import Counter
    kc = Counter()
    for p, data in new_items.items():
        for q in data:
            kc[q.get("kunci_jawaban")] += 1
    print("  " + ", ".join(f"{k}:{kc.get(k,0)}" for k in "ABCDE"))

    print(f"\nHASIL: {'LOLOS' if total_err == 0 else f'{total_err} ERROR'}")
    return 1 if total_err else 0


if __name__ == "__main__":
    sys.exit(main())
