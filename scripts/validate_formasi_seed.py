#!/usr/bin/env python3
"""Validate data/formasi_2026_seed.json + data/jurusan_taxonomy.json.

Juga memvalidasi seed Sekolah Rakyat & Guru Agama 2026 (event terpisah).

Schema per row (2026):
  id, tahun_seleksi=2026, instansi, unit_penempatan, jabatan, jenis_jabatan,
  kuota (int>0), jenjang, kualifikasi_raw, kualifikasi_normalized (list of valid
  taxonomy ids), syarat_tambahan, lokasi, sumber_url, fetched_at, verified (bool),
  event, jenis_formasi, kualifikasi (list), penghasilan_min/max (int atau None),
  usia_min/max (int atau None).

Exit 0 + PASS when everything holds; otherwise AssertionError/non-zero.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
TAX = DATA / "jurusan_taxonomy.json"

SEEDS = {
    "formasi_2026_seed.json": 2026,
    "formasi_2026_sekolah_rakyat_seed.json": 2026,
    "formasi_2026_guru_agama_seed.json": 2026,
    "formasi_2024_seed.json": 2024,  # arsip: tetap divalidasi
}

REQUIRED_26 = {
    "id", "tahun_seleksi", "instansi", "unit_penempatan", "jabatan",
    "jenis_jabatan", "kuota", "jenjang", "kualifikasi_raw",
    "kualifikasi_normalized", "syarat_tambahan", "lokasi", "sumber_url",
    "fetched_at", "verified", "event", "jenis_formasi", "kualifikasi",
    "penghasilan_min", "penghasilan_max", "usia_min", "usia_max",
}

REQUIRED_24 = {
    "id", "tahun_seleksi", "instansi", "unit_penempatan", "jabatan",
    "jenis_jabatan", "kuota", "jenjang", "kualifikasi_raw",
    "kualifikasi_normalized", "syarat_tambahan", "lokasi", "sumber_url",
    "fetched_at", "verified",
}


def main():
    tax = json.load(open(TAX, encoding="utf-8"))
    assert isinstance(tax, list) and tax, "taxonomy kosong/bukan list"
    tax_ids = {e["id"] for e in tax}
    assert len(tax_ids) == len(tax), "id taxonomy tidak unik"

    total = 0
    for fname, tahun in SEEDS.items():
        path = DATA / fname
        if not path.exists():
            print(f"SKIP (tidak ada): {fname}")
            continue
        seed = json.load(open(path, encoding="utf-8"))
        assert isinstance(seed, list) and seed, f"{fname} kosong/bukan list"
        required = REQUIRED_26 if tahun == 2026 else REQUIRED_24
        seen_ids = set()
        n = 0
        for r in seed:
            n += 1
            assert isinstance(r, dict), f"{fname} baris {n} bukan objek"
            missing = required - set(r)
            assert not missing, f"{fname} {r.get('id')} kurang kolom: {sorted(missing)}"
            assert isinstance(r["tahun_seleksi"], int) and r["tahun_seleksi"] == tahun, \
                f"{fname} {r['id']}: tahun_seleksi != {tahun}"
            assert isinstance(r["kuota"], int) and r["kuota"] > 0, \
                f"{fname} {r['id']}: kuota bukan int>0 ({r['kuota']!r})"
            assert isinstance(r["sumber_url"], str) and r["sumber_url"].startswith("http"), \
                f"{fname} {r['id']}: sumber_url tidak valid"
            assert isinstance(r["syarat_tambahan"], str) and isinstance(r["lokasi"], str), \
                f"{fname} {r['id']}: syarat/lokasi bukan str"
            assert isinstance(r["verified"], bool), f"{fname} {r['id']}: verified bukan bool"
            qid = r["id"]
            assert qid not in seen_ids, f"{fname} duplikat id: {qid}"
            seen_ids.add(qid)
            norm = r["kualifikasi_normalized"]
            assert isinstance(norm, list), f"{fname} {qid}: kualifikasi_normalized bukan list"
            for tid in norm:
                assert tid in tax_ids, f"{fname} {qid}: id taksonomi tak dikenal {tid!r}"
            if tahun == 2026:
                assert isinstance(r["event"], str) and r["event"], f"{fname} {qid}: event kosong"
                assert isinstance(r["jenis_formasi"], str) and r["jenis_formasi"], \
                    f"{fname} {qid}: jenis_formasi kosong"
                qarr = r["kualifikasi"]
                assert isinstance(qarr, list) and all(isinstance(x, str) for x in qarr), \
                    f"{fname} {qid}: kualifikasi bukan list[str]"
                for f in ("penghasilan_min", "penghasilan_max", "usia_min", "usia_max"):
                    v = r[f]
                    assert v is None or isinstance(v, int), f"{fname} {qid}: {f} bukan int/None"
        total += n
        print(f"PASS: {fname} -> {n} baris valid, kuota {sum(r['kuota'] for r in seed)}")
    print(f"PASS: {len(tax)} entri taksonomi; total {total} baris valid di semua seed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
