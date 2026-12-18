#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Bangun seed 2026 final + taksonomi entri baru.

Membaca:
  - /tmp/formasi_2026_nasional.json, /tmp/formasi_2026_sekolah_rawyat.json,
    /tmp/formasi_2026_guru.json (hasil normalize_formasi_2026.py)
  - data/jurusan_taxonomy.json (existing)
  - /tmp/prodi_uniqueik_2026.json (prodi -> jumlah, utk urutan prioritas)

Untuk tiap prodi unik: petakan ke taksonomi existing (exact nama/alias setelah
normalisasi). Yang tidak ketemu -> BUAT entri baru (slug stabil, rumpun ditebak,
alias variasi). Prodi berbeda dalam satu rumpun TIDAK digabung (norm menghapus
prefix jenjang saja; "S-1 SISTEM KOMPUTER" vs "S-1 REKAYASA SISTEM KOMPUTER"
tetap dua entri).

Keluaran (ditulis ke data/ dan apps/web/data/):
  - data/formasi_2026_seed.json            (Nasional, dataset utama)
  - data/formasi_2026_sekolah_rakyat_seed.json
  - data/formasi_2026_guru_agama_seed.json
  - data/jurusan_taxonomy.json             (existing + entri baru)
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
WEB_DATA = ROOT / "apps" / "web" / "data"

JENJANG_RE = re.compile(
    r'^(?:'
    r'(?:s[- ]?[123]|d[- ]?(?:[1-4]|iv|iii|ii|i))[\s.-]*'
    r'|(?:smk|slta|sma)[\s.-]*'
    r'|profesi[\s.-]*'
    r')',
    re.I,
)

RUMPUN_KEYWORDS = [
    ("Komputer/Informatika", ["komputer", "informatika", "perangkat lunak", "sistem informasi", "data sains", "ilmu komputer", "rekayasa perangkat", "teknologi informasi", "jaringan", "keamanan siber", "siber", "internet", "data", "basis data", "rekayasa perangkat lunak", "teknologi rekayasa komputer"]),
    ("Kesehatan", ["dokter", "spesialis", "perawat", "bidan", "farmasi", "keperawatan", "kesehatan", "kedokteran", "gigi", "gizi", "kebidanan", "kehamilan", "laboratorium medis", "radiologi", "terapi", "farmakologi", "klinis", "keperawatan", "farmasi", "gizi", "kesehatan masyarakat", "kesehatan lingkungan", "rekam medis", "tindakan medis", "okupasi", "anestesi", "neurosains", "patologi", "kardio", "hemodialisis", "orotik", "ortotik", "audio", "fisioterapi"]),
    ("Teknik", ["teknik", "rekayasa", "mesin", "elektro", "sipil", "arsitektur", "lingkungan", "survei", "geodesi", "nuklir", "bioproses", "metalurgi", "perkapalan", "penerbangan", "industri", "material", "mineral", "pertambangan", "geofisika", "geologi", "konstruksi", "elektronika", "telekomunikasi", "mekatronika", "permesinan", "logistik", "kartografi", "otomotif", "instrumentasi", "energi", "listrik", "bangunan", "transportasi", "aviasi", "kereta", "sinyal", "keselamatan", "keselamatan kerja", "perancangan", "pengelasan", "pendingin", "refrigerasi", "penerbangan"]),
    ("Pertanian/Kehutanan", ["pertanian", "kehutanan", "perikanan", "peternakan", "agribisnis", "tanaman", "ternak", "hutan", "lahan", "tanah", "perkebunan", "perbenihan", "budi daya", "akuakultur", "kelautan", "pangan", "agro", "perairan", "kehutanan", "planologi", "lahan kering", "perbenihan"]),
    ("MIPA/Sains", ["fisika", "biologi", "kimia", "matematika", "statistika", "statistik", "sains", "ilmu pengetahuan alam", "astronomi", "geofisika", "biokimia", "bioteknologi", "mikrobiologi", "biologi", "biomedis", "aktuaria", "geofisika", "astronomi", "nanosains", "ilmu lingkungan", "lingkungan"]),
    ("Ekonomi", ["ekonomi", "manajemen", "akuntansi", "bisnis", "keuangan", "administrasi", "perbankan", "asuransi", "pajak", "audit", "koperasi", "kewirausahaan", "agribisnis", "logistik", "pemasaran", "perencanaan", "pembangunan ekonomi", "akuntansi", "keuangan negara", "devisa", "valuta", "perbankan", "pasar modal", "investasi", "asuransi", "aktuaria", "pbb", "bea cukai", "kepabeanan"]),
    ("Pendidikan", ["pendidikan", "keguruan", "paud", "pgsd", "pengajaran", "pedagogi", "bimbingan", "konseling", "guru", "pengembang", "kurikulum", "nonformal", "luar sekolah", "khusus", "inklusif"]),
    ("Hukum", ["hukum", "hukum pidana", "hukum perdata", "notariat", "hukum"]),
    ("Sosial/Psikologi", ["sosiologi", "psikologi", "sosial", "kesejahteraan sosial", "antropologi", "ilmu politik", "administrasi publik", "kebijakan", "hubungan internasional", "komunikasi", "politik", "pemerintahan", "ketahanan", "pembangunan", "pemberdayaan", "masyarakat", "kepemimpinan", "humas", "hubungan masyarakat", "demografi", "kependudukan", "psikologi"]),
    ("Humaniora/Bahasa", ["bahasa", "sastra", "budaya", "filsafat", "sejarah", "sastra", "linguistik", "jurnalistik", "perpustakaan", "arsip", "jurnalis", "humaniora", "agama", "teologi", "islam", "keagamaan", "quran", "hadits", "syi", "filsafat", "perpustakaan", "kearsipan", "oriental", "asia", "eropa", "jerman", "jepang", "perancis", "inggris", "arab", "mandarin", "korea"]),
    ("Seni", ["seni", "desain", "film", "musik", "tari", "kriya", "kreatif", "animasi", "fotografi", "teater", "media", "multimedia", "aplikasi multimedia", "desain produk", "desain interior", "desain grafis", "seni rupa", "seni pertunjukan", "batik"]),
]


def norm(s):
    s = s.lower().strip()
    s = JENJANG_RE.sub("", s)
    s = re.sub(r"[^\w\s]", " ", s, flags=re.UNICODE)
    s = re.sub(r"\s+", " ", s)
    return s.strip()


def guess_rumpun(nama):
    low = nama.lower()
    for rumpun, kws in RUMPUN_KEYWORDS:
        for kw in kws:
            if kw in low:
                return rumpun
    return "Lainnya"


def slugify(name):
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "prodi"


def main():
    nasional = json.load(open("/tmp/formasi_2026_nasional.json", encoding="utf-8"))
    sekolah = json.load(open("/tmp/formasi_2026_sekolah_rawyat.json", encoding="utf-8"))
    guru = json.load(open("/tmp/formasi_2026_guru.json", encoding="utf-8"))
    taxonomy = json.load(open(DATA / "jurusan_taxonomy.json", encoding="utf-8"))
    prodi_counts = json.load(open("/tmp/prodi_unik_2026.json", encoding="utf-8"))

    by_id = {e["id"]: e for e in taxonomy}
    name_idx = {}
    alias_idx = {}
    for e in taxonomy:
        name_idx.setdefault(norm(e["nama"]), e["id"])
        for a in e.get("alias", []):
            alias_idx.setdefault(norm(a), e["id"])

    added = []
    stats = {"exact": 0, "alias": 0, "new": 0}

    def resolve(prodi):
        """Kembalikan id taksonomi utk satu string prodi; buat entri baru bila perlu."""
        n = norm(prodi)
        if not n:
            return None
        if n in name_idx:
            stats["exact"] += 1
            return name_idx[n]
        if n in alias_idx:
            stats["alias"] += 1
            return alias_idx[n]
        # buat entri baru
        slug = slugify(n)
        base = slug
        i = 1
        while slug in by_id:
            slug = f"{base}-{i}"
            i += 1
        entry = {
            "id": slug,
            "nama": prodi.upper(),
            "jenjang": [],
            "rumpun": guess_rumpun(prodi),
            "alias": [prodi.upper()],
        }
        by_id[slug] = entry
        name_idx[n] = slug
        added.append(entry)
        stats["new"] += 1
        return slug

    def fill(rows):
        for r in rows:
            ids = []
            for p in r["kualifikasi"]:
                tid = resolve(p)
                if tid:
                    ids.append(tid)
            r["kualifikasi_normalized"] = ids
        return rows

    nasional = fill(nasional)
    sekolah = fill(sekolah)
    guru = fill(guru)

    # simpan taksonomi final (existing + baru), dedup by id
    all_tax = []
    seen = set()
    for e in taxonomy + added:
        if e["id"] not in seen:
            seen.add(e["id"])
            all_tax.append(e)
    write_json(DATA / "jurusan_taxonomy.json", all_tax)
    write_json(WEB_DATA / "jurusan_taxonomy.json", all_tax)

    # simpan seed: Nasional -> formasi_2026_seed.json, sekolah/guru terpisah
    write_json(DATA / "formasi_2026_seed.json", nasional)
    write_json(WEB_DATA / "formasi_2026_seed.json", nasional)
    write_json(DATA / "formasi_2026_sekolah_rakyat_seed.json", sekolah)
    write_json(WEB_DATA / "formasi_2026_sekolah_rakyat_seed.json", sekolah)
    write_json(DATA / "formasi_2026_guru_agama_seed.json", guru)
    write_json(WEB_DATA / "formasi_2026_guru_agama_seed.json", guru)

    tot_prodi = len(prodi_counts)
    mapped = stats["exact"] + stats["alias"]
    print("=== RINGKASAN ===")
    print(f"prodi unik: {tot_prodi}")
    print(f"exact: {stats['exact']}, alias: {stats['alias']}, baru: {stats['new']}")
    print(f"terpetakan (exact+alias): {mapped} ({mapped/tot_prodi*100:.1f}%)")
    print(f"entri baru taksonomi: {stats['new']}")
    print(f"total taksonomi: {len(all_tax)}")
    print(f"Nasional: {len(nasional)} baris, kuota {sum(r['kuota'] for r in nasional)}")
    print(f"Sekolah Rakyat: {len(sekolah)} baris, kuota {sum(r['kuota'] for r in sekolah)}")
    print(f"Guru Agama: {len(guru)} baris, kuota {sum(r['kuota'] for r in guru)}")
    # simpan daftar unmapped (yang tak punya entri? semua dibuat entri, jadi kosong)
    json.dump(stats, open("/tmp/mapping_stats.json", "w"), indent=1)
    # catat prodi yang dibuat baru (utk laporan)
    json.dump([e["id"] for e in added], open("/tmp/taxonomy_added_ids.json", "w"), indent=1)
    print("saved.")


def write_json(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8")
    print("wrote", path)


if __name__ == "__main__":
    main()
