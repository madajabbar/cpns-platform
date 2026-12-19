# -*- coding: utf-8 -*-
"""Cek invarian Try Out UTBK #3 (batch2 2d) terhadap bank lama di main.

Memeriksa: komposisi per subtes, skema, id T3-* unik global, hp=10,
opsi A-E urut dengan skor kunci 5/lainnya 0, distribusi kunci seimbang
per subtes, topik termasuk taksonomi lama, dan nol pertanyaan identik
(stem persis maupun stem+seluruh opsi) terhadap bank lama dan antar soal baru.
Jalankan dari root repo: python3 soal/batch2d/cek_to3.py
"""
import collections
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EXPECTED = {"PU": 30, "PPU": 20, "PBM": 20, "PK": 15, "LBI": 30, "LBIng": 20, "PM": 20}
KUNCI = "ABCDE"
errors = []


def norm(s):
    return re.sub(r"\s+", " ", (s or "").strip().lower())


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


# Bank lama: seluruh bundel shared di main (drill + tryout CPNS/UTBK).
old = []
for path in sorted(glob.glob(os.path.join(ROOT, "shared", "questions", "*.json"))):
    if os.path.basename(path) == "utbk_tryout_03.json":
        continue
    old.extend(load(os.path.relpath(path, ROOT)))

# Taksonomi topik lama UTBK dari sumber content (TO#1/#2 + drill).
taxonomy = collections.defaultdict(set)
for path in glob.glob(os.path.join(ROOT, "content", "utbk", "*.json")):
    name = os.path.basename(path)
    if name == "spec.json" or name.startswith("to3_"):
        continue
    for q in load(os.path.relpath(path, ROOT)):
        taxonomy[q["subtes"]].add(q["topik"])

new = []
for subtes, expected in EXPECTED.items():
    data = load(os.path.join("content", "utbk", f"to3_{subtes}.json"))
    if len(data) != expected:
        errors.append(f"{subtes}: {len(data)} soal, harus {expected}")
    new.extend(data)

if len(new) != 155:
    errors.append(f"total {len(new)} soal, harus 155")

old_ids = {q["id"] for q in old}
seen_ids = set()
for q in new:
    label = q.get("id", "(tanpa id)")
    if not re.fullmatch(r"T3-(PU|PPU|PBM|PK|LBI|LBIng|PM)\d{2}", label or ""):
        errors.append(f"{label}: pola id tidak sesuai")
    if label in seen_ids or label in old_ids:
        errors.append(f"{label}: id tidak unik global")
    seen_ids.add(label)
    if q.get("hp") != 10:
        errors.append(f"{label}: hp harus 10")
    if q.get("kesulitan") not in ("mudah", "sedang", "sulit"):
        errors.append(f"{label}: kesulitan tidak dikenal")
    if q.get("topik") not in taxonomy[q.get("subtes")]:
        errors.append(f"{label}: topik di luar taksonomi lama")
    if not (q.get("pertanyaan") or "").strip() or not (q.get("pembahasan") or "").strip():
        errors.append(f"{label}: pertanyaan/pembahasan kosong")
    opsi = q.get("opsi") or []
    if [o.get("kunci") for o in opsi] != list(KUNCI):
        errors.append(f"{label}: opsi harus A-E urut")
    if len({norm(o.get("teks")) for o in opsi}) != 5:
        errors.append(f"{label}: teks opsi tidak unik")
    skor = {o.get("kunci"): o.get("skor") for o in opsi}
    if skor.get(q.get("kunci_jawaban")) != 5 or sorted(skor.values()) != [0, 0, 0, 0, 5]:
        errors.append(f"{label}: skor harus kunci 5, lainnya 0")

for subtes, expected in EXPECTED.items():
    dist = collections.Counter(q["kunci_jawaban"] for q in new if q["subtes"] == subtes)
    if set(dist.values()) != {expected // 5} or len(dist) != 5:
        errors.append(f"{subtes}: distribusi kunci tidak seimbang {dict(dist)}")

def stem_key(q):
    return norm(q["pertanyaan"])


def full_key(q):
    return norm(q["pertanyaan"]) + "||" + "|".join(sorted(norm(o["teks"]) for o in q["opsi"]))


for name, key_fn in (("stem persis", stem_key), ("stem+opsi", full_key)):
    seen = {key_fn(q): q["id"] for q in old}
    for q in new:
        k = key_fn(q)
        if k in seen:
            errors.append(f"{q['id']}: pertanyaan identik ({name}) dengan {seen[k]}")
        seen[k] = q["id"]

dist_total = collections.Counter(q["kunci_jawaban"] for q in new)
print("per subtes:", {s: sum(1 for q in new if q["subtes"] == s) for s in EXPECTED})
print("distribusi kunci total:", dict(sorted(dist_total.items())))
print("bank lama dibandingkan:", len(old), "soal")
if errors:
    print("\n".join(errors))
    sys.exit(1)
print("cek_to3 OK: 155 soal, nol identik terhadap bank lama dan antar soal baru")

