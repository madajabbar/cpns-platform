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
import { useEntitlement } from "@/lib/entitlement";
import { ADS_CONFIG, shouldShowInterstitial } from "@/lib/ads";
import InterstitialAdModal from "@/components/InterstitialAdModal";

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  green: "#22a06b",
  amber: "#d97706",
  red: "#e0454f",
  border: "#eef1f6",
};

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
  background: C.card,
  borderRadius: "20px",
  padding: "24px",
  boxShadow: "0 1px 3px rgba(16,24,40,.06)",
  border: `1px solid ${C.border}`,
  width: "100%",
  boxSizing: "border-box",
};

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        background: `${color}18`,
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
  const [adOpen, setAdOpen] = useState(false);
  const [adPending, setAdPending] = useState<{ q: string; f: JenjangFilter } | null>(null);
  const ent = useEntitlement();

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

  // Interstitial iklan pra-pencarian: gratis (tamu / non-premium) + iklan
  // aktif => tampil modal, pencarian dijalankan setelah modal ditutup.
  // Premium bebas iklan => langsung cari. Mencegah tembak ganda saat modal terbuka.
  function requestSearch(q: string, f: JenjangFilter) {
    const premium = ent.level === "premium";
    if (!shouldShowInterstitial({ enabled: ADS_CONFIG.enabled, premium })) {
      doSearch(q, f);
      return;
    }
    if (adOpen) return;
    setAdPending({ q, f });
    setAdOpen(true);
  }

  function handleAdClose() {
    setAdOpen(false);
    const p = adPending;
    setAdPending(null);
    if (p) doSearch(p.q, p.f);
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
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        color: C.text,
      }}
    >
      <div style={{ maxWidth: "min(1080px, 100%)", margin: "0 auto", padding: "24px 20px 64px" }}>
        <BackButton fallback="/" style={{ marginBottom: 16 }} />
        {/* === Header jujur === */}
        <div style={{ ...card, marginBottom: 20 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            <div style={{ fontSize: "22px", fontWeight: 800, lineHeight: 1.25 }}>
              Data formasi CPNS 2026
            </div>
            <AuthBar />
          </div>
          <div style={{ fontSize: "14px", color: C.sub, marginTop: 6 }}>
            Data dari API resmi SSCASN, diambil pada{" "}
            {res?.meta?.fetched_at ?? "18 Des 2026"}.{" "}
            <b style={{ color: C.red }}>Kompilasi</b>, bukan situs resmi.
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: "12px",
              color: C.sub,
              background: "#fff7ed",
              border: "1px solid #fed7aa",
              borderRadius: "10px",
              padding: "10px 12px",
            }}
          >
            Bukan situs resmi BKN. Pendaftaran sah hanya di sscasn.bkn.go.id.
          </div>
          <div style={{ marginTop: 12, fontSize: "12px", color: C.sub }}>
            Cakupan data: {res?.meta?.instansiCount ?? "23"} instansi ·{" "}
            {res?.meta?.totalRows ?? "28.683"} formasi.
          </div>
        </div>

        {/* === Pencarian === */}
        <div style={{ ...card, marginBottom: 20 }}>
          <div style={{ fontSize: "15px", fontWeight: 700, marginBottom: 10 }}>
            Matcher Jurusan
          </div>
          <div style={{ position: "relative" }}>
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
                padding: "12px 14px",
                borderRadius: "12px",
                border: `1px solid ${C.border}`,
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
                  boxShadow: "0 8px 24px rgba(16,24,40,.12)",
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

          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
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
                  background: filter === f ? `${C.accent}14` : C.card,
                  color: filter === f ? C.accent : C.sub,
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {f}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 14 }}>
            <button
              onClick={() => requestSearch(query, filter)}
              disabled={busy}
              style={{
                padding: "12px 18px",
                borderRadius: "12px",
                border: "none",
                background: C.accent,
                color: "#fff",
                fontWeight: 700,
                fontSize: "14px",
                cursor: busy ? "wait" : "pointer",
              }}
            >
              {busy ? "Mencari…" : "Cari formasi"}
            </button>
            {err && <span style={{ marginLeft: 12, color: C.red, fontSize: "13px" }}>{err}</span>}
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
            Jurusan "{query}" tidak dikenali di taksonomi. Coba pilih dari saran.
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
          <div style={{ fontSize: "17px", fontWeight: 800, marginBottom: 4 }}>Tracker Saya</div>
          <div style={{ fontSize: "12px", color: C.sub, marginBottom: 12 }}>
            Maksimal {TRACKER_MAX} formasi (aturan tier gratis).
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
          .fs-chip, .fs-simpan { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; }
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
    <InterstitialAdModal open={adOpen} onClose={handleAdClose} />
    </>
  );
}

function Kartu({ item, onSimpan }: { item: MatchItem; onSimpan: () => void }) {
  const row = item.row;
  return (
    <div style={{ ...card, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontWeight: 700, fontSize: "14px" }}>{row.jabatan}</div>
          <div style={{ fontSize: "12px", color: C.sub, marginTop: 2 }}>
            {row.instansi} · {row.unit_penempatan}
          </div>
          <div style={{ fontSize: "12px", color: C.sub, marginTop: 2 }}>
            Lokasi: {row.lokasi || "-"} · Jenjang: {labelJenjang(row)}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "20px", fontWeight: 800 }}>{row.kuota}</div>
          <div style={{ fontSize: "11px", color: C.sub }}>kuota</div>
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
            padding: "8px 14px",
            borderRadius: "10px",
            border: "none",
            background: C.accent,
            color: "#fff",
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
