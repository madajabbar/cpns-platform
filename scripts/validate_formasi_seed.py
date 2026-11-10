#!/usr/bin/env python3
"""Validate data/formasi_2024_seed.json + data/jurusan_taxonomy.json.

Schema per row:
  id, tahun_seleksi=2024, instansi, unit_penempatan, jabatan, jenis_jabatan,
  kuota (int>0), jenjang, kualifikasi_raw, kualifikasi_normalized (list of valid
  taxonomy ids), syarat_tambahan, lokasi, sumber_url, fetched_at, verified (bool).

Exit 0 + PASS when everything holds; otherwise AssertionError/non-zero.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED = ROOT / "data" / "formasi_2024_seed.json"
TAX = ROOT / "data" / "jurusan_taxonomy.json"

REQUIRED = {
    "id", "tahun_seleksi", "instansi", "unit_penempatan", "jabatan",
    "jenis_jabatan", "kuota", "jenjang", "kualifikasi_raw",
    "kualifikasi_normalized", "syarat_tambahan", "lokasi", "sumber_url",
    "fetched_at", "verified",
}


def load():
    seed = json.load(open(SEED, encoding="utf-8"))
    tax = json.load(open(TAX, encoding="utf-8"))
    assert isinstance(seed, list) and seed, "seed kosong/bukan list"
    assert isinstance(tax, list) and tax, "taxonomy kosong/bukan list"
    return seed, tax


def main():
    seed, tax = load()
    tax_ids = {e["id"] for e in tax}
    assert len(tax_ids) == len(tax), "id taxonomy tidak unik"
    seen_ids = set()
    n = 0
    for r in seed:
        n += 1
        assert isinstance(r, dict), f"baris {n} bukan objek"
        missing = REQUIRED - set(r)
        assert not missing, f"baris {r.get('id')} kurang kolom: {sorted(missing)}"
        assert isinstance(r["tahun_seleksi"], int) and r["tahun_seleksi"] == 2024, \
            f"baris {r['id']}: tahun_seleksi != 2024"
        assert isinstance(r["kuota"], int) and r["kuota"] > 0, \
            f"baris {r['id']}: kuota bukan int>0 ({r['kuota']!r})"
        assert isinstance(r["sumber_url"], str) and r["sumber_url"].startswith("http"), \
            f"baris {r['id']}: sumber_url tidak valid"
        assert isinstance(r["syarat_tambahan"], str) and isinstance(r["lokasi"], str), \
            f"baris {r['id']}: syarat/lokasi bukan str"
        assert isinstance(r["verified"], bool), f"baris {r['id']}: verified bukan bool"
        qid = r["id"]
        assert qid not in seen_ids, f"duplikat id: {qid}"
        seen_ids.add(qid)
        norm = r["kualifikasi_normalized"]
        assert isinstance(norm, list), f"baris {qid}: kualifikasi_normalized bukan list"
        for tid in norm:
            assert tid in tax_ids, f"baris {qid}: id taksonomi tak dikenal {tid!r}"
    print(f"PASS: {n} baris valid, {len(tax)} entri taksonomi, semua id valid+unik.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
