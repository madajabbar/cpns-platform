"use client";

import type { Mode, Subtes } from "../lib/types";
import type { TryoutId } from "../lib/questions";
import { DEFAULT_TRACK } from "../lib/tracks";
import { TRACK_CONFIG } from "../lib/trackconfig";

/**
 * Kartu intro sebelum battle:
 * - drill lantai: nama musuh + menara + jumlah soal/HP + tombol Mulai.
 * - boss: kartu intro fase per subtes resmi track.
 * Termasuk toggle mode ujian polos (pilihan tersimpan di progres).
 */
export default function IntroCard({
  mode,
  subtes,
  tryoutId = 1,
  track = DEFAULT_TRACK,
  enemyName,
  towerName,
  enemyMeta,
  questionCount,
  totalHp,
  plain,
  onTogglePlain,
  onStart,
}: {
  mode: Mode;
  subtes: Subtes;
  tryoutId?: TryoutId;
  track?: string;
  enemyName: string;
  towerName: string;
  enemyMeta: string;
  questionCount: number;
  totalHp: number;
  plain: boolean;
  onTogglePlain: (v: boolean) => void;
  onStart: () => void;
}) {
  const isBoss = mode === "boss";
  const cfg = TRACK_CONFIG[track] ?? TRACK_CONFIG.cpns;
  const phases = cfg.subtes.map((s, i) => ({
    sub: s.slug,
    label: `Fase ${i + 1} · ${s.nama} · ${s.count} soal`,
  }));
  const bossTotal = cfg.subtes.reduce((n, s) => n + s.count, 0);
  const bossMinutesTotal = cfg.subtes.reduce((n, s) => n + s.minutes, 0);
  const bossSub = track === "utbk"
    ? `${bossTotal} soal · ${bossMinutesTotal} menit · skor latihan (estimasi)`
    : "Seratus sepuluh soal · seratus menit";

  return (
    <div className="ic-root">
      <div className="ic-card">
        <div className="ic-eyebrow">{isBoss ? "PERTEMPURAN BOS" : "PERTEMPURAN"}</div>

        {isBoss ? (
          <div className="ic-boss">
            <div className="ic-title">Bos Besar · Try Out #{tryoutId}</div>
            <div className="ic-sub">{bossSub}</div>
            <div className="ic-phases">
              {phases.map((p) => (
                <div key={p.sub} className="ic-phase">
                  <span className="ic-phase-badge">{p.sub}</span>
                  <span>{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="ic-enemy">
            <div className="ic-title">{enemyName}</div>
            <div className="ic-sub">{towerName}</div>
            <div className="ic-meta">{enemyMeta}</div>
            <div className="ic-stats">
              <div className="ic-stat">
                <div className="ic-stat-num">{questionCount}</div>
                <div className="ic-stat-label">soal</div>
              </div>
              <div className="ic-stat">
                <div className="ic-stat-num">{totalHp}</div>
                <div className="ic-stat-label">HP musuh</div>
              </div>
            </div>
          </div>
        )}

        <label className="ic-plain">
          <input
            type="checkbox"
            checked={plain}
            onChange={(e) => onTogglePlain(e.target.checked)}
          />
          <span>
            Mode Ujian Polos
            <small>tampilan bersih tanpa adegan/animasi · engine & penilaian sama</small>
          </span>
        </label>

        <button className="ic-start" onClick={onStart}>
          Mulai
        </button>
      </div>

      <style>{`
        .ic-root {
          min-height: 100dvh;
          background: radial-gradient(120% 120% at 50% 0%, #1a2140 0%, #10142a 45%, #090c1a 100%);
          display: flex; align-items: center; justify-content: center;
          padding: 24px 16px; box-sizing: border-box;
          font-family: system-ui, sans-serif;
        }
        .ic-card {
          width: min(440px, 100%);
          background: linear-gradient(180deg, rgba(15,20,40,.97), rgba(8,12,30,.98));
          border: 2px solid #d9b45b; border-radius: 18px;
          box-shadow: 0 0 0 1px rgba(0,0,0,.6), 0 20px 46px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.08);
          padding: 24px 22px 22px; color: #efe8d8; text-align: center;
          animation: icIn .4s cubic-bezier(.22,.6,.25,1);
        }
        .ic-eyebrow { font-size: 11px; font-weight: 800; letter-spacing: 2px; color: #cbb478; margin-bottom: 12px; }
        .ic-title { font-size: 21px; font-weight: 800; color: #fff6e0; }
        .ic-sub { font-size: 13px; color: #cbb478; margin-top: 5px; }
        .ic-meta { font-size: 12px; color: #8a7a5c; margin-top: 10px; }
        .ic-stats { display: flex; justify-content: center; gap: 28px; margin-top: 18px; }
        .ic-stat-num { font-size: 26px; font-weight: 800; color: #d9b45b; }
        .ic-stat-label { font-size: 12px; color: #8a7a5c; margin-top: 2px; }
        .ic-phases { margin-top: 18px; display: flex; flex-direction: column; gap: 8px; }
        .ic-phase {
          display: flex; align-items: center; justify-content: center; gap: 10px;
          font-size: 14px; font-weight: 600;
          background: rgba(255,255,255,.05); border: 1px solid rgba(217,180,91,.35);
          border-radius: 10px; padding: 9px 12px;
        }
        .ic-phase-badge {
          background: #d9b45b; color: #231a08; font-weight: 800; font-size: 11px;
          border-radius: 7px; padding: 2px 8px;
        }
        .ic-plain {
          display: flex; align-items: flex-start; gap: 10px; text-align: left;
          margin-top: 20px; padding: 12px 14px;
          background: rgba(255,255,255,.04); border: 1px solid rgba(150,158,190,.3);
          border-radius: 12px; cursor: pointer; font-size: 13.5px; font-weight: 600;
        }
        .ic-plain input { margin-top: 2px; accent-color: #d9b45b; }
        .ic-plain small { display: block; font-weight: 400; color: #8a7a5c; margin-top: 3px; font-size: 11.5px; }
        .ic-start {
          margin-top: 16px; width: 100%;
          background: #d9b45b; color: #231a08;
          font: inherit; font-weight: 800; font-size: 15px; letter-spacing: .5px;
          border: none; border-radius: 12px; padding: 14px; cursor: pointer;
          transition: filter .15s, transform .1s;
          box-shadow: 0 6px 20px rgba(217,180,91,.25);
        }
        .ic-start:hover { filter: brightness(1.06); }
        .ic-start:active { transform: translateY(1px); }
        @keyframes icIn { from { opacity: 0; transform: translateY(18px) scale(.98); } to { opacity: 1; transform: none; } }
        @media (max-width: 430px) { .ic-title { font-size: 18px; } }
        @media (prefers-reduced-motion: reduce) { .ic-card { animation: none !important; } }
      `}</style>
    </div>
  );
}
