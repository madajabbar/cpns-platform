#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Petakan prodi 2026 ke taksonomi jurusan (mirror normalizeJurusan TS).

Membaca /tmp/prodi_unik_2026.json (prodi -> jumlah) + data/jurusan_taxonomy.json.
Output:
  - /tmp/prodi_mapped.json   { prodi: {tax_id, mode: exact|alias|normalized} }
  - /tmp/prodi_unmapped.json { prodi: jumlah }
  - /tmp/taxonomy_new.json   entri taksonomi BARU yang perlu ditambahkan
  - /tmp/mapping_report.txt  ringkasan

Normalisasi setara TS normalizeJurusan:
  lowercase, buang awalan jenjang, ganti non-huruf/angka -> spasi, trim.
"""
import json, re, sys
from collections import OrderedDict

# Buang prefix jenjang/tingkat: "s-1", "d-iv", "d-iii", "profesi", "smk",
# "slta", "sma", "diploma iii" dst, di awal nama prodi.
JENJANG_RE = re.compile(
    r'^(?:'
    r'(?:s[- ]?[123]|d[- ]?(?:[1-4]|iv|iii|ii|i))[\s.-]*'
    r'|(?:smk|slta|sma)[\s.-]*'
    r'|profesi[\s.-]*'
    r')',
    re.I,
)

def norm(s):
    s = s.lower().strip()
    s = JENJANG_RE.sub('', s)
    # Ganti non-kata-huruf/angka (termasuk aksen) dgn spasi.
    # Python 3.13 belum dukung \p{L} pada re; pakai kelas Unicode manual:
    # menggabungkan huruf Latin + angka + spasi, sisanya dibuang.
    s = re.sub(r"[^\w\s]", " ", s, flags=re.UNICODE)
    s = re.sub(r"\s+", " ", s)
    return s.strip()

# muat prodi
prodi_counts = json.load(open('/tmp/prodi_unik_2026.json'), object_pairs_hook=OrderedDict)
# muat taksonomi: map id -> entry, dan kombinasi nama+alias normalized
tax = json.load(open('data/jurusan_taxonomy.json'))
by_id = {e['id']: e for e in tax}
# index: normalized(nama) -> id ; normalized(alias) -> id
name_idx = {}
alias_idx = {}
for e in tax:
    name_idx.setdefault(norm(e['nama']), e['id'])
    for a in e.get('alias', []):
        alias_idx.setdefault(norm(a), e['id'])

mapped = {}     # prodi -> {tax_id, mode}
unmapped = {}   # prodi -> jumlah
tax_new = []    # entri baru
seen_new = set()

for prodi, cnt in prodi_counts.items():
    n = norm(prodi)
    tid = None
    mode = None
    if n in name_idx:
        tid, mode = name_idx[n], 'exact'
    elif n in alias_idx:
        tid, mode = alias_idx[n], 'alias'
    if tid:
        mapped[prodi] = {'tax_id': tid, 'mode': mode}
    else:
        unmapped[prodi] = cnt

# Prodi unmapped -> buat entri taksonomi baru.
# Cari slug stabil: slugify nama (sudah tanpa jenjang).
def slugify(name):
    s = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    return s

for prodi, cnt in unmapped.items():
    n = norm(prodi)
    if n in seen_new:
        continue
    seen_new.add(n)
    # rumpun default 'Lainnya'; biarkan dipetakan manual bila perlu
    slug = slugify(n)
    # jamin unik
    base = slug
    i = 1
    while slug in by_id:
        slug = f"{base}-{i}"
        i += 1
    entry = {
        "id": slug,
        "nama": prodi.upper(),
        "jenjang": [],
        "rumpun": "Lainnya",
        "alias": [prodi.upper()],
    }
    by_id[slug] = entry
    name_idx.setdefault(n, slug)
    tax_new.append(entry)

json.dump(mapped, open('/tmp/prodi_mapped.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(unmapped, open('/tmp/prodi_unmapped.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(tax_new, open('/tmp/taxonomy_new.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)

# ringkasan
with open('/tmp/mapping_report.txt','w',encoding='utf-8') as f:
    f.write(f"prodi unik total: {len(prodi_counts)}\n")
    f.write(f"terpetakan: {len(mapped)} ({len(mapped)/len(prodi_counts)*100:.1f}%)\n")
    f.write(f"tidak terpetakan: {len(unmapped)} ({len(unmapped)/len(prodi_counts)*100:.1f}%)\n")
    f.write(f"entri baru taksonomi: {len(tax_new)}\n")
print("mapped:", len(mapped), "unmapped:", len(unmapped), "new taxonomy:", len(tax_new))
