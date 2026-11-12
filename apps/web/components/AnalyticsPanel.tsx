"use client";

import type { PlayerProgress } from "../lib/progress";
import { computeAnalytics, ENOUGH_TOTAL } from "../lib/analytics";
import { subtesFor } from "../lib/trackconfig";
import { DEFAULT_TRACK } from "../lib/tracks";
import ProgressBar from "./ProgressBar";

const C = {
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  green: "#22a06b",
  red: "#e0454f",
  border: "#eef1f6",
};

export default function AnalyticsPanel({
  p,
  go,
}: {
  p: PlayerProgress;
  go: (href: string) => void;
}) {
  const a = computeAnalytics(p);

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 20,
        padding: 24,
        boxShadow: "0 1px 3px rgba(16,24,40,.06)",
        border: `1px solid ${C.border}`,
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>Analisa Kelemahan</div>
        <div style={{ fontSize: 12, color: C.sub }}>{a.total} soal terjawab</div>
      </div>

      {!a.enough ? (
        <div style={{ fontSize: 13, color: C.sub, fontStyle: "italic", lineHeight: 1.6 }}>
          Data belum cukup — jawab minimal {ENOUGH_TOTAL} soal agar angka analisa akurat.
          <button
            className="an-cta"
            onClick={() => go("/battle?mode=drill")}
            style={{
              display: "block",
              marginTop: 10,
              background: C.accent,
              color: "#fff",
              border: "none",
              borderRadius: 12,
              padding: "10px 16px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Mulai Berlatih
          </button>
        </div>
      ) : (
        <>
          <div style={{ fontSize: 12, color: C.sub, marginBottom: 10 }}>Akurasi per gerbang</div>
          {subtesFor(DEFAULT_TRACK).map((st) => {
            const s = a.perSubtes.find((x) => x.subtes === st);
            if (!s) return null;
            const pct = Math.round(s.akurasi * 100);
            return (
              <div key={st} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                  <span style={{ fontWeight: 600, color: C.text }}>{st}</span>
                  <span style={{ color: C.sub }}>
                    {pct}% · {s.benar}/{s.attempts}
                  </span>
                </div>
                <ProgressBar value={s.benar} max={s.attempts} color={pct >= 60 ? C.green : C.red} />
              </div>
            );
          })}

          <div style={{ marginTop: 18, fontSize: 12, color: C.sub, marginBottom: 8 }}>
            3 topik terlemah — latih langsung
          </div>
          {a.weakest.length === 0 ? (
            <div style={{ fontSize: 13, color: C.sub, fontStyle: "italic" }}>
              Belum cukup data per topik — terus berlatih.
            </div>
          ) : (
            a.weakest.map((w) => {
              const pct = Math.round(w.akurasi * 100);
              return (
                <div key={w.floorKey || w.nama} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, marginBottom: 5 }}>
                    <span style={{ fontWeight: 600, color: C.text }}>{w.nama}</span>
                    <span style={{ color: C.sub }}>
                      {pct}% · {w.attempts}×
                    </span>
                  </div>
                  <ProgressBar value={w.benar} max={w.attempts} color={C.red} />
                  {w.floorKey ? (
                    <button
                      onClick={() => go(`/battle?mode=drill&subtes=${w.subtes}&topik=${w.floorKey}`)}
                      style={{
                        marginTop: 6,
                        background: "#fff",
                        color: C.accent,
                        border: `1px solid ${C.accent}`,
                        borderRadius: 9,
                        padding: "5px 12px",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      Latih topik ini
                    </button>
                  ) : null}
                </div>
              );
            })
          )}
        </>
      )}
    </div>
  );
}
