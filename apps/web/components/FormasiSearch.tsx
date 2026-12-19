"use client";

import { useEffect, useState } from "react";
import rawTaxonomy from "@/data/jurusan_taxonomy.json";
import {
  normalizeJurusan,
  suggesiTaxonomy,
  labelJenjang,
  type JenjangFilter,
  type MatchGroup,
  type MatchResponse,
  type MatchItem,
  type Prodi,
  summarizeMatch,
} from "@/lib/matcher";
import {
  trackerStorageKey,
  TRACKER_MAX,
  STATUS_TRACKER,
  addTrackerEntry,
  setTrackerStatus,
  removeTrackerEntry,
  type TrackerEntry,
  type StatusTracker,
} from "@/lib/tracker";
import BackButton from "@/components/BackButton";
import { currentNs } from "@/lib/namespace";
import AuthBar from "@/components/AuthBar";
import AuthPrompt from "@/components/AuthPrompt";
import { isAuthenticated } from "@/lib/auth";

const C = {
  bg: "var(--bg)",
  card: "var(--panel)",
  text: "var(--ink)",
  sub: "var(--muted)",
  accent: "var(--a)",
  green: "var(--b)",
  amber: "var(--c-deep)",
  red: "var(--a)",
  border: "var(--line)",
};

const CHIP_JURUSAN = [
  "Semua Jurusan",
  "Hukum",
  "Akuntansi",
  "Teknik Informatika",
  "Kesehatan Masyarakat",
  "Pendidikan Guru",
];

const GRUP_LABEL: Record<MatchGroup, string> = {
  Exact: "Exact",
  Rumpun: "Rumpun",
  Terbuka: "Terbuka",
};

const GRUP_WARNA: Record<MatchGroup, string> = {
  Exact: C.accent,
  Rumpun: C.green,
  Terbuka: C.amber,
};

const PELUANG_WARNA: Record<string, string> = {
  Tinggi: C.green,
  Sedang: C.amber,
  Rendah: C.red,
};

const FILTERS: readonly JenjangFilter[] = ["Semua", "SMA", "D3", "S1", "S2"];
const taxonomy: Prodi[] = rawTaxonomy as unknown as Prodi[];

const card: React.CSSProperties = {
  background: "var(--panel)",
  backgroundImage: "var(--card-dots)",
  backgroundSize: "9px 9px",
  borderRadius: "var(--radius)",
  padding: "24px",
  boxShadow: "var(--shadow-card)",
  border: "var(--bw) dashed var(--line)",
  width: "100%",
  boxSizing: "border-box",
};

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        background: "var(--panel2)",
        border: `1px dashed ${color}`,
        color,
        borderRadius: "999px",
        padding: "2px 10px",
        fontSize: "12px",
        fontWeight: 700,
      }}
    >
      {label}
    </span>
  );
}

export default function FormasiSearch() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<JenjangFilter>("Semua");
  const [res, setRes] = useState<MatchResponse | null>(null);
  const [offsets, setOffsets] = useState<Record<MatchGroup, number>>({
    Exact: 0,
    Rumpun: 0,
    Terbuka: 0,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [focus, setFocus] = useState(false);
  const [authPrompt, setAuthPrompt] = useState(false);
  const [chip, setChip] = useState<string>("Semua Jurusan");

  const [tracker, setTracker] = useState<TrackerEntry[]>([]);
  const [trackMsg, setTrackMsg] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(trackerStorageKey(currentNs()));
      if (raw) setTracker(JSON.parse(raw));
    } catch {
      /* abaikan */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(trackerStorageKey(currentNs()), JSON.stringify(tracker));
    } catch {
      /* abaikan */
    }
  }, [tracker]);

  const qn = normalizeJurusan(query);
  const sugg: Prodi[] = qn ? suggesiTaxonomy(taxonomy, query) : [];

  async function doSearch(q: string, f: JenjangFilter) {
    setBusy(true);
    setErr("");
    try {
      const p = new URLSearchParams({ q, jenjang: f, offset: "0", limit: "50" });
      const r: MatchResponse = await fetch(`/api/formasi-match?${p}`).then((x) => x.json());
      setRes(r);
      setOffsets({ Exact: 0, Rumpun: 0, Terbuka: 0 });
    } catch {
      setErr("Gagal memuat data. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  // Gratis semuanya: pencarian langsung jalan, tanpa gerbang apa pun.
  function requestSearch(q: string, f: JenjangFilter) {
    doSearch(q, f);
  }

  function pilihChip(nama: string) {
    setChip(nama);
    if (nama === "Semua Jurusan") {
      setQuery("");
      setRes(null);
      setErr("");
      return;
    }
    setQuery(nama);
    requestSearch(nama, filter);
  }

  async function loadMore(g: MatchGroup) {
    const nextOff = offsets[g] + 50;
    setBusy(true);
    try {
      const p = new URLSearchParams({ q: query, jenjang: filter, offset: String(nextOff), limit: "50" });
      const r: MatchResponse = await fetch(`/api/formasi-match?${p}`).then((x) => x.json());
      setRes((prev) =>
        prev
          ? {
              ...prev,
              groups: {
                ...prev.groups,
                [g]: {
                  total: r.groups[g].total,
                  items: [...prev.groups[g].items, ...r.groups[g].items],
                },
              },
            }
          : prev,
      );
      setOffsets((o) => ({ ...o, [g]: nextOff }));
    } catch {
      setErr("Gagal memuat lebih banyak hasil.");
    } finally {
      setBusy(false);
    }
  }

  function saveEntry(item: MatchItem) {
    // Simpan tracker WAJIB akun (progres tersimpan di server / papan peringkat).
    if (!isAuthenticated()) {
      setAuthPrompt(true);
      return;
    }
    const row = item.row;
    const entry: TrackerEntry = {
      id: row.id,
      status: "Belum dilamar",
      savedAt: new Date().toISOString(),
      snapshot: {
        jabatan: row.jabatan,
        instansi: row.instansi,
        unit_penempatan: row.unit_penempatan,
        lokasi: row.lokasi || "-",
        kuota: row.kuota,
        jenjang: labelJenjang(row),
        kualifikasi_raw: row.kualifikasi_raw,
        sumber_url: row.sumber_url,
        group: GRUP_LABEL[item.group],
      },
    };
    const out = addTrackerEntry(tracker, entry);
    setTracker(out.entries);
    setTrackMsg(out.error ?? `Tersimpan (${out.entries.length}/${TRACKER_MAX}).`);
  }

  return (
    <>
    <main
      style={{
        background: C.bg,
        minHeight: "100vh",
        fontFamily: "var(--font-body)",
        color: C.text,
      }}
    >
      <div style={{ maxWidth: "min(1120px, 100%)", margin: "0 auto", padding: "24px 20px 64px" }}>
        <BackButton fallback="/" style={{ marginBottom: 16 }} />
        {/* === Kepala Berburu Formasi 2026 (spec Peta Nusantara) === */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
            <span className="badge">Fitur Unggulan · Publik, Tanpa Login</span>
            <AuthBar />
          </div>
          <h1 className="display" style={{ fontSize: "clamp(1.9rem, 4.5vw, 3rem)", margin: "14px 0 10px" }}>
            Berburu Formasi 2026
          </h1>
          <p style={{ maxWidth: "56ch", fontSize: "0.95rem", lineHeight: 1.6, color: C.sub, margin: 0 }}>
            Ada 28.683 formasi CPNS 2026 resmi SSCASN. Ketik atau pilih jurusanmu — matcher
            akan menunjukkan formasi yang cocok, kuota, dan instansinya.
          </p>
          <div style={{ marginTop: 12, fontSize: "12px", color: C.sub }}>
            Data dari API resmi SSCASN, diambil pada {res?.meta?.fetched_at ?? "18 Des 2026"}.{" "}
            <b style={{ color: C.red }}>Kompilasi</b>, bukan situs resmi. Cakupan data:{" "}
            {res?.meta?.instansiCount ?? "23"} instansi · {res?.meta?.totalRows ?? "28.683"} formasi.
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: "12px",
              color: C.text,
              background: "var(--panel2)",
              border: "var(--bw) dashed var(--c)",
              borderRadius: "var(--plate)",
              padding: "10px 12px",
            }}
          >
            Bukan situs resmi BKN. Pendaftaran sah hanya di sscasn.bkn.go.id.
          </div>
          <div className="motif-band" style={{ marginTop: 18 }} aria-hidden="true" />
        </div>

        {/* === Pencarian === */}
        <div style={{ ...card, marginBottom: 20 }}>
          <div className="hand" style={{ marginBottom: 10 }}>
            Kak Nara: ketik jurusanmu, biar matcher yang berburu!
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "stretch" }}>
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocus(true)}
              onBlur={() => setTimeout(() => setFocus(false), 150)}
              onKeyDown={(e) => {
                if (e.key === "Enter") requestSearch(query, filter);
              }}
              placeholder="Ketik jurusan… mis. sistem komputer"
              style={{
                width: "100%",
                boxSizing: "border-box",
                minHeight: 52,
                padding: "12px 20px",
                borderRadius: "var(--pill)",
                border: "var(--bw) solid var(--line)",
                background: "var(--panel2)",
                color: C.text,
                fontFamily: "var(--font-body)",
                fontSize: "14px",
                outline: "none",
              }}
            />
            {qn && focus && sugg.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: C.card,
                  border: `1px solid ${C.border}`,
                  borderRadius: "12px",
                  marginTop: 4,
                  maxHeight: 220,
                  overflowY: "auto",
                  zIndex: 20,
                  boxShadow: "var(--shadow-card)",
                }}
              >
                {sugg.map((p) => (
                  <button
                    key={p.id}
                    onMouseDown={() => {
                      setQuery(p.nama);
                      requestSearch(p.nama, filter);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 14px",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: "13px",
                      borderBottom: `1px solid ${C.border}`,
                    }}
                  >
                    {p.nama}{" "}
                    <span style={{ color: C.sub }}>· {p.rumpun}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="btn btn-primary fs-cari"
            onClick={() => requestSearch(query, filter)}
            disabled={busy}
            style={{ minHeight: 52, cursor: busy ? "wait" : "pointer" }}
          >
            {busy ? "Mencari…" : "Cari Formasi"}
          </button>
          </div>
          {err && <div style={{ marginTop: 10, color: C.red, fontSize: "13px" }}>{err}</div>}

          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }} aria-label="Chip jurusan">
            {CHIP_JURUSAN.map((nama) => (
              <button
                key={nama}
                className={`chip fs-chip${chip === nama ? " chip-active" : ""}`}
                aria-pressed={chip === nama}
                onClick={() => pilihChip(nama)}
              >
                {nama}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: C.sub }}>Jenjang:</span>
            {FILTERS.map((f) => (
              <button
                key={f}
                className="fs-chip"
                onClick={() => {
                  setFilter(f);
                  if (qn) doSearch(query, f);
                }}
                style={{
                  padding: "8px 14px",
                  borderRadius: "999px",
                  border: `1px solid ${filter === f ? C.accent : C.border}`,
                  background: filter === f ? "var(--a)" : "var(--panel2)",
                  color: filter === f ? "var(--on-a)" : C.sub,
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {f}
              </button>
            ))}
          </div>

        </div>

        {/* === Hasil === */}
        {res && !busy && res.prodi && (
          <div style={{ marginBottom: 14, fontSize: "13px", color: C.sub }}>
            <b style={{ color: C.text }}>{res.prodi.nama}</b> · rumpun {res.prodi.rumpun}. Hasil
            dikelompokkan & terurut kuota terbesar.
          </div>
        )}

        {res && res.prodi && !busy && (() => {
          const s = summarizeMatch(res);
          const stats: [string, string, number][] = [
            ["Exact", GRUP_WARNA.Exact, s.exact],
            ["Rumpun", GRUP_WARNA.Rumpun, s.rumpun],
            ["Total baris", C.text, s.totalBaris],
          ];
          return (
            <div
              style={{
                ...card,
                marginBottom: 20,
                display: "flex",
                gap: 32,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              {stats.map(([label, color, n]) => (
                <div key={label}>
                  <div
                    style={{
                      fontSize: "11px",
                      color: C.sub,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: ".04em",
                      marginBottom: 2,
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 800, color, lineHeight: 1.1 }}>
                    {n.toLocaleString("id-ID")}
                  </div>
                </div>
              ))}
            </div>
          );
        })()}

        {res && res.notFound && (
          <div style={{ ...card, marginBottom: 16, color: C.sub }}>
            Belum ada formasi untuk &ldquo;{query}&rdquo; di data 28.683 formasi resmi SSCASN 2026.
            Coba pilih salah satu jurusan di atas, atau ketik nama jurusan lain.
          </div>
        )}

        {res && res.prodi &&
          (["Exact", "Rumpun", "Terbuka"] as MatchGroup[]).map((g) => {
            const grp = res.groups[g];
            return (
              <div key={g} style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <Badge label={GRUP_LABEL[g]} color={GRUP_WARNA[g]} />
                  <span style={{ fontSize: "13px", color: C.sub }}>
                    {grp.total} formasi
                  </span>
                </div>
                {grp.items.length === 0 ? (
                  <div style={{ fontSize: "13px", color: C.sub, fontStyle: "italic" }}>
                    Tidak ada hasil untuk kelompok ini.
                  </div>
                ) : (
                  <div className="formasi-grid">
                    {grp.items.map((item) => <Kartu key={item.row.id} item={item} onSimpan={() => saveEntry(item)} />)}
                  </div>
                )}
                {grp.items.length < grp.total && (
                  <button
                    onClick={() => loadMore(g)}
                    disabled={busy}
                    style={{
                      marginTop: 8,
                      padding: "10px 16px",
                      borderRadius: "10px",
                      border: `1px solid ${C.border}`,
                      background: C.card,
                      color: C.accent,
                      fontWeight: 700,
                      fontSize: "13px",
                      cursor: busy ? "wait" : "pointer",
                    }}
                  >
                    Muat lebih ({grp.total - grp.items.length} lagi)
                  </button>
                )}
              </div>
            );
          })}

        {/* === Tracker === */}
        <div style={{ marginTop: 28 }}>
          <h2 className="display" style={{ fontSize: "1.4rem", margin: "0 0 4px" }}>Tracker Saya</h2>
          <div style={{ fontSize: "12px", color: C.sub, marginBottom: 12 }}>
            Maksimal {TRACKER_MAX} formasi tersimpan di tracker-mu.
          </div>
          {trackMsg && (
            <div style={{ fontSize: "13px", color: C.accent, marginBottom: 8 }}>{trackMsg}</div>
          )}
          {tracker.length === 0 ? (
            <div style={{ ...card, color: C.sub, fontSize: "13px", fontStyle: "italic" }}>
              Belum ada formasi tersimpan.
            </div>
          ) : (
            tracker.map((t) => (
              <div key={t.id} style={{ ...card, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "14px" }}>{t.snapshot.jabatan}</div>
                    <div style={{ fontSize: "12px", color: C.sub, marginTop: 2 }}>
                      {t.snapshot.instansi} · {t.snapshot.unit_penempatan}
                    </div>
                    <div style={{ fontSize: "12px", color: C.sub, marginTop: 2 }}>
                      {t.snapshot.lokasi} · Kuota {t.snapshot.kuota} · {t.snapshot.jenjang}
                    </div>
                    <div style={{ marginTop: 6, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Badge label={t.snapshot.group} color={GRUP_WARNA[t.snapshot.group as MatchGroup]} />
                      <select
                        value={t.status}
                        onChange={(e) => setTracker(setTrackerStatus(tracker, t.id, e.target.value as StatusTracker))}
                        style={{
                          padding: "4px 8px",
                          borderRadius: "8px",
                          border: `1px solid ${C.border}`,
                          fontSize: "12px",
                          background: C.card,
                        }}
                      >
                        {STATUS_TRACKER.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => setTracker(removeTrackerEntry(tracker, t.id))}
                        style={{
                          padding: "4px 10px",
                          borderRadius: "8px",
                          border: `1px solid ${C.border}`,
                          background: C.card,
                          color: C.red,
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ marginTop: 32, fontSize: "11px", color: C.sub, lineHeight: 1.6 }}>
          Peluang pada kartu adalah estimasi heuristik dari kuota & kekhususan kualifikasi,{" "}
          <b>bukan prediksi lolos</b>. Tetap verifikasi syarat asli di sumber resmi.
        </div>
      </div>

      <style>{`
        .formasi-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
        @media (min-width: 640px) { .formasi-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1024px) { .formasi-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 430px) {
          .fs-chip, .fs-simpan, .fs-cari { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; }
          .fs-kuota { text-align: left !important; display: flex; align-items: baseline; gap: 8px; }
        }
      `}</style>
    </main>
    {authPrompt && (
      <AuthPrompt
        target="/formasi"
        intro="Menyimpan formasi butuh akun, Pejuang — agar daftar lamaranmu tersimpan."
        onClose={() => setAuthPrompt(false)}
      />
    )}
    </>
  );
}

function Kartu({ item, onSimpan }: { item: MatchItem; onSimpan: () => void }) {
  const row = item.row;
  return (
    <div style={{ ...card, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontWeight: 700, fontSize: "1.02rem", overflowWrap: "anywhere" }}>{row.jabatan}</div>
          <div style={{ fontSize: "12px", color: C.sub, marginTop: 2 }}>
            {row.instansi} · Penempatan {row.lokasi || row.unit_penempatan}
          </div>
          <div style={{ fontSize: "12px", color: C.sub, marginTop: 2 }}>
            {row.unit_penempatan} · Jenjang: {labelJenjang(row)}
          </div>
          <span
            style={{
              display: "inline-block",
              marginTop: 8,
              background: "var(--panel2)",
              border: "1px dashed var(--c)",
              color: C.text,
              borderRadius: "var(--pill)",
              padding: "2px 10px",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Kuota: {row.kuota} formasi
          </span>
        </div>
        <div className="fs-kuota" style={{ textAlign: "right" }}>
          <div className="display" style={{ fontSize: "1.5rem", color: "var(--b)" }}>{row.kuota}</div>
          <div style={{ fontSize: "0.72rem", color: C.sub, textTransform: "uppercase", letterSpacing: ".04em" }}>Kuota</div>
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: "12px", color: C.sub }}>
        <b>Kualifikasi:</b> {row.kualifikasi_raw}
      </div>

      <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <Badge label={GRUP_LABEL[item.group]} color={GRUP_WARNA[item.group]} />
        <Badge label={item.peluang} color={PELUANG_WARNA[item.peluang]} />
        <span style={{ fontSize: "12px", color: C.sub }}>
          {item.alasan}. {item.peluangAlasan}
        </span>
      </div>
      <div style={{ fontSize: "11px", color: C.sub, marginTop: 4 }}>
        Peluang = estimasi heuristik, bukan prediksi lolos.
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <a
          href={row.sumber_url}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: "13px", color: C.accent, fontWeight: 700 }}
        >
          Sumber ↗
        </a>
        <button
          className="fs-simpan"
          onClick={onSimpan}
          style={{
            padding: "8px 16px",
            borderRadius: "var(--pill)",
            border: "var(--bw) dashed rgba(255, 248, 233, 0.7)",
            outline: "2px solid var(--a)",
            outlineOffset: 1,
            background: C.accent,
            color: "var(--on-a)",
            fontWeight: 700,
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          Simpan
        </button>
      </div>
    </div>
  );
}
