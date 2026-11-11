#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Helper batch 1a: merge slice list ke berkas shared/questions/*.json.

Strategi idempotent: muat target (jika ada), buang item yg id-nya sama dgn
slice baru, lalu tambahkan slice di belakang, tulis ulang. Aman dijalankan
berulang & bertahap per kelompok.
"""
import json
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LETTERS = ["A", "B", "C", "D", "E"]


def bank_path(rel):
    return os.path.join(ROOT, rel)


def merge(rel, items):
    path = bank_path(rel)
    data = []
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    new_ids = {q["id"] for q in items}
    kept = [q for q in data if q["id"] not in new_ids]
    combined = kept + items
    with open(path, "w", encoding="utf-8") as f:
        json.dump(combined, f, ensure_ascii=False, indent=1)
    return len(combined), len(kept), len(items)


def rebalance(items, seed=11):
    """Relabel kunci agar sebaran A-E wajar (mendekati merata).

    Hanya menukar huruf opsi; teks & skor tetap. Jawaban benar (skor 5)
    diletakkan pada huruf sesuai jadwal seimbang yang ditentukan seed.
    """
    n = len(items)
    seq = (LETTERS * (n // 5 + 1))[:n]
    rng = random.Random(seed)
    rng.shuffle(seq)
    for item, target in zip(items, seq):
        opsi = item["opsi"]
        correct = next(o for o in opsi if o["skor"] == 5)
        holder = next(o for o in opsi if o["kunci"] == target)
        # tukar huruf antara opsi benar dan opsi pemegang target
        correct["kunci"], holder["kunci"] = holder["kunci"], correct["kunci"]
        item["kunci_jawaban"] = target
    return items
