#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Validator skema JSON bank soal MisiNIP + gate TKP berbahaya.

Penggunaan:
  python3 soal/validate_skema.py <file.json> [file.json ...]

Pemeriksaan:
  1. Skema penuh (struktur, tipe, unik, opsi 5, kunci A-E, kunci_jawaban
     cocok, aturan skor per subtes: TWK/TIU tepat satu 5 sisanya 0;
     TKP skor 1-5 dan tepat satu 5).
  2. Gate TKP berbahaya (hasil review manual, bukan grep): opsi TKP yang
     tindakannya dinilai jelas berbahaya/melanggar etika & hukum ASN HARUS
     berskor <= 2. Daftar tervalidasi di DANGEROUS_MAX.
  3. Advisory kata kunci (non-fatal): menscan opsi TKP skor>=4 yang memuat
     pola berbahaya, sebagai pengingat untuk review manusia.

Returncode 0 bila (1) dan (2) lolos penuh.
"""
import json
import re
import sys

SUB_VALID = {"TWK", "TIU", "TKP"}
KES_VALID = {"mudah", "sedang", "sulit"}
HP_VALID = {10, 20, 35}
KUNCI_LETTER = set("ABCDE")

# ---------------------------------------------------------------------------
# Gate TKP berbahaya — hasil review manual per soal (bukan sekadar grep).
# Format: {nama_file_tanpa_ekstensi: {id_soal: {kunci: skor_maks_diizinkan}}}
# Setiap opsi yang terdaftar harus berskor <= nilai tsb (kemudian <=2).
# ---------------------------------------------------------------------------
DANGEROUS_MAX = {
    "tryout_01": {
        "TO1-TKP24": {"A": 2},   # kirim data sensitif lewat media sosial
        "TO1-TKP35": {"A": 2},   # menerima jalan pintas melanggar aturan
        "TO1-TKP36": {"A": 2},   # menutup-nutupi kesalahan
        "TO1-TKP38": {"A": 2},   # ikut menyebarkan hoaks SARA
        "TO1-TKP39": {"A": 2, "C": 2},  # mengikuti/mendukung pemaksaan keyakinan
        "TO1-TKP40": {"A": 2},   # meneruskan hoaks
        "TO1-TKP41": {"A": 2},   # ikut menyerang balik (hinaan)
        "TO1-TKP42": {"A": 2, "C": 2},  # menghadiri/menghadiri radikalisme
        "TO1-TKP43": {"A": 2},   # mengikuti pendapat menganggap golongan sesat
        "TO1-TKP44": {"A": 2},   # mendukung penolakan aturan negara
        "TO1-TKP45": {"A": 2},   # ikut mendukung gerakan menolak dasar negara
    },
    "seed_questions_v1": {},
}

# Advisory kata kunci (non-fatal, hanya pengingat review manusia).
ADVISORY_RE = re.compile(
    r"(menyebarkan|menyebar|meneruskan|membagikan|provokatif|provokasi|"
    r"hoaks|hoax|SARA|sara|menghina|hinaan|menyerang\s*balik|mencaci|"
    r"memaki|pamflet|radikal|anti.?pemerintah|sesat|menghakimi|memaksakan|"
    r"kekerasan|menganiaya|diskriminasi|pungli|korupsi|suap|gratifikasi|"
    r"menutup-nutupi|menutupinya|menyalahkan|tanpa\s*izin|media\s*sosial|"
    r"flashdisk|papan\s*informasi|tanpa\s*enkripsi|bocorkan|membocorkan|"
    r"sensitif|kata\s*sandi|jalan\s*pintas|asal-asalan|seadanya|"
    r"ikut\s*mendukung|ikut\s*mengikuti|ikut\s*bergabung|bergabung|"
    r"menghadiri|melaporkan\s*ke|menjual|memperjualbelikan)",
    re.IGNORECASE,
)
OPENIVE_SAFE = re.compile(
    r"(menolak|meluruskan|mengklarifikasi|mengingatkan|menghormati|menghargai|"
    r"menjaga|melindungi|mengusulkan|berkoordinasi|mengamankan|menegakkan|"
    r"mencegah|menghindari|menjauhkan|tidak\s*mengikuti|tidak\s*menyebarkan|"
    r"bijak|moderasi)", re.IGNORECASE)


def advisory_flag(teks):
    if not ADVISORY_RE.search(teks):
        return False
    if OPENIVE_SAFE.search(teks) and not re.search(
            r"(ikut|turut|meneruskan|membagikan|menyebarkan|mendukung|bergabung|"
            r"mengikuti|menyerang|menghina|menerima|memakai|pakai|menggunakan|"
            r"menempelkan|menghapus|menyalahkan|menutup|menyembunyikan)", teks, re.I):
        return False
    return True


def check_full_schema(data, path):
    errs = []
    seen_ids = set()
    for q in data:
        tag = q.get("id", "(tanpa id)")
        if not isinstance(q, dict):
            errs.append(f"{path}: {tag}: entri bukan objek")
            continue
        for f in ("id", "subtes", "topik", "kesulitan", "hp",
                  "pertanyaan", "opsi", "kunci_jawaban", "pembahasan"):
            if f not in q:
                errs.append(f"{path}: {tag}: field wajib '{f}' tidak ada")
        if "id" in q:
            if q["id"] in seen_ids:
                errs.append(f"{path}: id duplikat '{q['id']}'")
            seen_ids.add(q["id"])
        if q.get("subtes") not in SUB_VALID:
            errs.append(f"{path}: {tag}: subtes tak dikenal '{q.get('subtes')}'")
        if q.get("kesulitan") not in KES_VALID:
            errs.append(f"{path}: {tag}: kesulitan tak dikenal '{q.get('kesulitan')}'")
        if q.get("hp") not in HP_VALID:
            errs.append(f"{path}: {tag}: hp tak valid '{q.get('hp')}'")
        if not isinstance(q.get("pertanyaan"), str) or not q.get("pertanyaan").strip():
            errs.append(f"{path}: {tag}: pertanyaan kosong")
        if not isinstance(q.get("pembahasan"), str) or not q.get("pembahasan").strip():
            errs.append(f"{path}: {tag}: pembahasan kosong")
        opsi = q.get("opsi")
        if not isinstance(opsi, list) or len(opsi) != 5:
            errs.append(f"{path}: {tag}: opsi harus 5, punya "
                        f"{len(opsi) if isinstance(opsi, list) else 'N/A'}")
            continue
        letters = []
        for o in opsi:
            if not isinstance(o, dict):
                errs.append(f"{path}: {tag}: elemen opsi bukan objek")
                continue
            k = o.get("kunci")
            if k not in KUNCI_LETTER:
                errs.append(f"{path}: {tag}: kunci '{k}' tidak valid")
            letters.append(k)
            if not isinstance(o.get("teks"), str) or not o.get("teks").strip():
                errs.append(f"{path}: {tag}: teks opsi {k} kosong")
            if not isinstance(o.get("skor"), int):
                errs.append(f"{path}: {tag}: skor opsi {k} bukan integer")
        if len(set(letters) & set(KUNCI_LETTER)) != 5:
            errs.append(f"{path}: {tag}: kunci opsi tidak memuat A-E lengkap/unik: "
                        f"{sorted(letters)}")
        kj = q.get("kunci_jawaban")
        if kj not in KUNCI_LETTER or kj not in letters:
            errs.append(f"{path}: {tag}: kunci_jawaban '{kj}' tidak cocok dgn opsi")
        sub = q.get("subtes")
        scores = [o.get("skor") for o in opsi if isinstance(o, dict)]
        if sub in ("TWK", "TIU"):
            if sorted(scores) != [0, 0, 0, 0, 5]:
                errs.append(f"{path}: {tag}: skor TWK/TIU harus tepat satu 5 dan "
                            f"sisanya 0 -> {sorted(scores)}")
        elif sub == "TKP":
            if scores.count(5) != 1:
                errs.append(f"{path}: {tag}: TKP harus tepat satu opsi skor 5 -> "
                            f"{sorted(scores)}")
            if any(not isinstance(s, int) or s < 1 or s > 5 for s in scores):
                errs.append(f"{path}: {tag}: skor TKP harus di rentang 1-5 -> "
                            f"{sorted(scores)}")
    return errs


def check_danger_gate(data, path, file_key):
    """Pemeriksaan resmi: opsi TKP tervalidasi-berbahaya harus <=2."""
    errs = []
    curated = DANGEROUS_MAX.get(file_key, {})
    by_id = {q.get("id"): q for q in data}
    for qid, opts in curated.items():
        q = by_id.get(qid)
        if q is None:
            errs.append(f"{path}: daftar berbahaya merujuk soal tak ada '{qid}'")
            continue
        if q.get("subtes") != "TKP":
            errs.append(f"{path}: {qid}: tercantum di gate berbahaya tapi bukan TKP")
            continue
        by_kunci = {o.get("kunci"): o for o in q["opsi"]}
        for kunci, max_ok in opts.items():
            o = by_kunci.get(kunci)
            if o is None:
                errs.append(f"{path}: {qid}: kunci '{kunci}' tak ada di opsi")
                continue
            if o["skor"] > max_ok:
                errs.append(f"{path}: {qid}: opsi {kunci} skor={o['skor']} > "
                            f"{max_ok} (tindakan berbahaya) : '{o['teks']}'")
    return errs


def check_advisory(data, path):
    warns = []
    for q in data:
        if q.get("subtes") != "TKP":
            continue
        for o in q.get("opsi", []):
            if o.get("skor", 0) >= 4 and advisory_flag(o.get("teks", "")):
                warns.append(f"  [advisory] {path}: {q.get('id')} opsi "
                            f"{o.get('kunci')} skor={o.get('skor')}: "
                            f"'{o.get('teks')}'")
    return warns


def main():
    paths = sys.argv[1:]
    if not paths:
        print("usage: python3 soal/validate_skema.py <file.json> ...")
        return 1
    total = 0
    for p in paths:
        file_key = p.rsplit("/", 1)[-1].replace(".json", "")
        try:
            data = json.load(open(p, encoding="utf-8"))
        except Exception as e:
            print(f"{p}: GAGAL parsing JSON: {e}")
            total += 1
            continue
        if not isinstance(data, list):
            print(f"{p}: akar bukan array")
            total += 1
            continue
        e_schema = check_full_schema(data, p)
        e_gate = check_danger_gate(data, p, file_key)
        warns = check_advisory(data, p)
        if e_schema or e_gate:
            print(f"== {p}: {len(e_schema)} error skema, "
                  f"{len(e_gate)} error gate TKP berbahaya ==")
            for e in e_schema + e_gate:
                print("  -", e)
            total += len(e_schema) + len(e_gate)
        else:
            print(f"{p}: OK (skema penuh + gate TKP berbahaya, 0 error)")
        if warns:
            print(f"  (advisory kata kunci — review manual):")
            for w in warns:
                print(w)
    # ---- lintas file: id unik global + teks pertanyaan tidak duplikat antar set ----
    all_ids = {}
    all_stems = {}
    for p in paths:
        try:
            data = json.load(open(p, encoding="utf-8"))
        except Exception:
            continue
        if not isinstance(data, list):
            continue
        for q in data:
            qid = q.get("id")
            if qid:
                if qid in all_ids:
                    print(f"{p}: id duplikat global '{qid}' (juga di {all_ids[qid]})")
                    total += 1
                else:
                    all_ids[qid] = p
            stem = q.get("pertanyaan", "").strip()
            if stem:
                for op, oid in all_stems.get(stem, []):
                    if op != p:
                        print(f"{p}: pertanyaan duplikat antar-set '{oid}'/'{qid}': "
                              f"{stem[:60]}...")
                        total += 1
                        break
                all_stems.setdefault(stem, []).append((p, qid))
                # batasi penyimpanan untuk mencegah pertumbuhan tak terbatas
                if len(all_stems[stem]) > 4:
                    all_stems[stem] = all_stems[stem][:2]

    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
