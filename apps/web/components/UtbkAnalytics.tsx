"use client";

import { useEffect, useState } from "react";
import { loadProgress } from "../lib/progress";
import { computeAnalytics } from "../lib/analytics";
import { subtesFor } from "../lib/trackconfig";

/**
 * Ringkasan analitik track UTBK (fondasi G1):
 * akurasi per subtes + topik terlemah, dibaca dari riwayat jawaban lokal.
 */
export default function UtbkAnalytics({ track = "utbk" }: { track?: string }) {
  const [stats, setStats] = useState<ReturnType<typeof computeAnalytics> | null>(null);

  useEffect(() => {
    setStats(computeAnalytics(loadProgress(track), track));
  }, [track]);

  if (!stats) return <div className="ua-loading">Memuat analitik…</div>;

  if (!stats.enough) {
    return (
      <div className="ua-empty">
        Ajak dulu 10 soal — analitik kelemahanmu muncul di sini.
      </div>
    );
  }

  const order = subtesFor(track);

  return (
    <div className="ua-wrap">
      <div className="ua-grid">
        {order.map((st) => {
          const s = stats.perSubtes.find((x) => x.subtes === st);
          if (!s || s.attempts === 0) {
            return (
              <div key={st} className="ua-cell">
                <b>{st}</b>
                <span className="ua-num">—</span>
                <span className="ua-sub">belum ada</span>
              </div>
            );
          }
          return (
            <div key={st} className="ua-cell">
              <b>{st}</b>
              <span className="ua-num">{Math.round(s.akurasi * 100)}%</span>
              <span className="ua-sub">{s.benar} benar · {s.attempts} soal</span>
            </div>
          );
        })}
      </div>

      {stats.weakest.length > 0 && (
        <>
          <div className="ua-title">Topik Terlemah</div>
          <ul className="ua-weak">
            {stats.weakest.map((w) => (
              <li key={w.floorKey}>
                {w.nama}
                <span className="ua-pct">{Math.round(w.akurasi * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <style>{`
        .ua-wrap { margin-top: 4px; }
        .ua-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 8px; }
        .ua-cell { background: #161a2e; border: 1px solid #262c4a; border-radius: 10px; padding: 10px 12px; color: #efe8d8; font-size: 13px; }
        .ua-cell b { color: #d9b45b; font-size: 12px; letter-spacing: .5px; display: block; margin-bottom: 4px; }
        .ua-num { font-size: 20px; font-weight: 800; color: #fff6e0; }
        .ua-sub { display: block; font-size: 11px; color: #8a7a5c; margin-top: 2px; }
        .ua-title { margin: 14px 0 6px; font-size: 13px; font-weight: 700; color: #cbb478; }
        .ua-weak { list-style: none; display: flex; flex-direction: column; gap: 6px; padding: 0; margin: 0; }
        .ua-weak li { display: flex; justify-content: space-between; font-size: 13px; color: #efe8d8; background: #161a2e; border: 1px solid #262c4a; border-radius: 8px; padding: 8px 12px; }
        .ua-pct { color: #f2707a; font-weight: 700; }
        .ua-empty, .ua-loading { font-size: 13px; color: #8a7a5c; }
      `}</style>
    </div>
  );
}
