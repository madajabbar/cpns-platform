#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Normalisasi raw API SSCASN 2026 -> data/formasi_2026_seed.json.

Sumber: GET https://api-rekrutmen.bkn.go.id/portal/api/spf/<event_id>
Menghasilkan file seed 2026 mengikuti skema 2024 (data/formasi_2024_seed.json)
+ field baru: event, jenis_formasi, kualifikasi (array prodi), penghasilan_min/max,
usia_min/max.

Skema per row:
  id, tahun_seleksi=2026, event, instansi, unit_penempatan, jabatan,
  jenis_jabatan, kuota, jenjang, kualifikasi_raw, kualifikasi (list prodi raw),
  kualifikasi_normalized (list id taksonomi), jenis_formasi, usia_min/max,
  penghasilan_min/max, syarat_tambahan, lokasi, sumber_url, fetched_at, verified.

Usage: python3 scripts/normalize_formasi_2026.py <spf_nasional.json> <out.json>
"""
import json
import re
import sys
from pathlib import Path

SSCASN_URL = "https://sscasn.bkn.go.id/daftar-formasi"

# Map group_pendidikan (API) -> jenjang compact yang dimengerti matcher.
JENJANG_MAP = [
    (re.compile(r"Diploma IV", re.I), "D-IV"),
    (re.compile(r"Diploma III/.*Muda|Diploma III", re.I), "D-III"),
    (re.compile(r"Diploma II", re.I), "D-II"),
    (re.compile(r"Diploma I", re.I), "D-I"),
    (re.compile(r"SLTA|SMA|SMK", re.I), "SMA"),
    (re.compile(r"S-3", re.I), "S-3"),
    (re.compile(r"S-2", re.I), "S-2"),
    (re.compile(r"S-1/Sarjana|S-1", re.I), "S-1"),
]


def norm_jenjang(gp):
    if not gp:
        return ""
    out = []
    for rx, label in JENJANG_MAP:
        if rx.search(gp):
            if label not in out:
                out.append(label)
    return "; ".join(out)


def split_prodi(nama_pendidikan):
    """'D-IV A | S-1 B' -> ['D-IV A', 'S-1 B']. None -> []."""
    if not nama_pendidikan:
        return []
    return [p.strip() for p in nama_pendidikan.split("|") if p.strip()]


def norm_instansi(inst):
    # API pakai nama penuh; distabilkan (huruf kecil, spasi -> -) utk slug lookup
    return inst.strip()


def pick_id(row, event_slug, idx):
    # Pakai UUID API + event_slug biar stabil & unik.
    return f"{event_slug}:{row['id']}"


def normalize(raw, event_slug, event_nama, fetched_at):
    out = []
    seen = set()
    for i, r in enumerate(raw):
        rid = pick_id(r, event_slug, i)
        if rid in seen:
            continue
        seen.add(rid)
        prodi_pieces = split_prodi(r.get("nama_pendidikan"))
        row = {
            "id": rid,
            "tahun_seleksi": 2026,
            "event": event_nama,
            "instansi": norm_instansi(r.get("instansi") or ""),
            "unit_penempatan": (r.get("lokasi_formasi") or "").strip(),
            "jabatan": (r.get("nama_jabatan") or "").strip(),
            "jenis_jabatan": (r.get("jenis_pengadaan") or "").strip(),
            "kuota": int(r.get("jumlah") or 0),
            "jenjang": norm_jenjang(r.get("group_pendidikan")),
            "kualifikasi_raw": (r.get("nama_pendidikan") or "").strip(),
            "kualifikasi": prodi_pieces,
            "kualifikasi_normalized": [],
            "jenis_formasi": (r.get("jenis_formasi") or "").strip(),
            "usia_min": r.get("usia_min"),
            "usia_max": r.get("usia_max"),
            "penghasilan_min": r.get("penghasilan_min"),
            "penghasilan_max": r.get("penghasilan_max"),
            "syarat_tambahan": "",
            "lokasi": "",
            "sumber_url": SSCASN_URL,
            "fetched_at": fetched_at,
            "verified": True,
        }
        out.append(row)
    return out


def main():
    if len(sys.argv) < 3:
        sys.exit("usage: normalize_formasi_2026.py <spf_raw.json> <out.json> [event_slug] [event_nama]")
    src, dst = sys.argv[1], sys.argv[2]
    event_slug = sys.argv[3] if len(sys.argv) > 3 else "nasional-2026"
    event_nama = sys.argv[4] if len(sys.argv) > 4 else "Seleksi CASN Nasional 2026"
    raw = json.load(open(src, encoding="utf-8"))
    data = raw.get("data", raw) if isinstance(raw, dict) else raw
    print(f"raw rows: {len(data)}")
    rows = normalize(data, event_slug, event_nama, "2026-12-18")
    Path(dst).write_text(
        json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    total_kuota = sum(r["kuota"] for r in rows)
    instansi = {r["instansi"] for r in rows}
    print(f"OK: {len(rows)} baris, kuota {total_kuota}, {len(instansi)} instansi -> {dst}")


if __name__ == "__main__":
    main()
