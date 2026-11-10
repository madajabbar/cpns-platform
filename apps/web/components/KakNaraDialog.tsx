"use client";

import { useEffect, useRef, useState } from "react";
import { sound } from "../lib/sound";

/**
 * Kotak dialog JRPG klasik — Kak Nara.
 * - Teks ketik per karakter + bunyi blip.
 * - Ketuk: saat mengetik → tampil penuh; sebaliknya → lanjut baris / selesai.
 * - Potret: placeholder monogram elegan (aset gambar menyusul fase aset).
 */
export default function KakNaraDialog({
  lines,
  onDone,
  title = "Kak Nara",
}: {
  lines: string[];
  onDone: () => void;
  title?: string;
}) {
  const [li, setLi] = useState(0);
  const [chars, setChars] = useState(0);
  const shown = lines[li] ?? "";
  const typing = chars < shown.length;

  const advanceRef = useRef<() => void>(() => {});
  advanceRef.current = () => {
    if (typing) {
      setChars(shown.length);
      return;
    }
    if (li < lines.length - 1) {
      setLi(li + 1);
      setChars(0);
    } else {
      onDone();
    }
  };

  // ketik per karakter
  useEffect(() => {
    if (chars >= shown.length) return;
    const t = window.setTimeout(() => {
      setChars((c) => c + 1);
      sound.sfx("blip");
    }, 26);
    return () => window.clearTimeout(t);
  }, [chars, shown]);

  // tombol Enter/Space untuk lanjut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        advanceRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="kn-root"
      onClick={() => advanceRef.current()}
      role="dialog"
      aria-label={title}
    >
      <div className="kn-box">
        <div className="kn-nameplate">
          <span className="kn-name">
            <svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true">
              <circle cx="20" cy="20" r="18.5" fill="#141a2e" stroke="#d9b45b" strokeWidth="1.5" />
              <text x="20" y="26" textAnchor="middle" fontSize="15" fontWeight="700" fill="#d9b45b" fontFamily="Georgia, serif">
                KN
              </text>
            </svg>
            {title}
          </span>
        </div>

        <div className="kn-body">
          <div className="kn-portrait">
            <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
              <circle cx="32" cy="32" r="30" fill="#141a2e" stroke="#d9b45b" strokeWidth="1.5" />
              <text x="32" y="40" textAnchor="middle" fontSize="24" fontWeight="700" fill="#d9b45b" fontFamily="Georgia, serif">
                KN
              </text>
            </svg>
          </div>
          <div className="kn-text">
            <span>{shown.slice(0, chars)}</span>
            {typing && <span className="kn-caret">▌</span>}
          </div>
        </div>

        <div className="kn-next">{typing ? "" : "▼"}</div>
      </div>

      <style>{`
        .kn-root {
          position: fixed; inset: 0; z-index: 9995;
          background: rgba(4,6,16,.62);
          display: flex; align-items: flex-end; justify-content: center;
          padding: 0 16px 6vh; box-sizing: border-box; cursor: pointer;
          font-family: system-ui, sans-serif;
        }
        .kn-box {
          position: relative; width: min(560px, 100%);
          background: linear-gradient(180deg, rgba(15,20,40,.96), rgba(8,12,30,.97));
          border: 2px solid #d9b45b; border-radius: 14px;
          box-shadow: 0 0 0 1px rgba(0,0,0,.6), 0 18px 40px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.08);
          padding: 14px 16px 16px; color: #efe8d8;
          animation: knUp .3s cubic-bezier(.22,.6,.25,1);
        }
        .kn-nameplate { position: absolute; top: -14px; left: 16px; }
        .kn-name {
          display: inline-flex; align-items: center; gap: 6px;
          background: #1a2140; border: 1.5px solid #d9b45b; border-bottom: none;
          border-radius: 10px 10px 0 0; padding: 6px 12px;
          font-weight: 800; font-size: 13px; letter-spacing: .4px; color: #fff6e0;
        }
        .kn-body { display: flex; gap: 14px; align-items: flex-start; margin-top: 10px; }
        .kn-portrait { flex: none; }
        .kn-portrait svg { display: block; filter: drop-shadow(0 3px 8px rgba(0,0,0,.5)); }
        .kn-text {
          flex: 1; font-size: 15px; line-height: 1.5; min-height: 72px;
          padding-top: 4px; color: #f4eedf; user-select: none;
        }
        .kn-caret { color: #d9b45b; animation: knBlink .5s step-end infinite; }
        .kn-next {
          text-align: right; font-size: 12px; color: #d9b45b;
          animation: knPulse 1s ease-in-out infinite; min-height: 14px;
        }
        @keyframes knUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes knBlink { 50% { opacity: 0; } }
        @keyframes knPulse { 0%,100% { opacity: .4; } 50% { opacity: 1; } }
        @media (max-width: 430px) {
          .kn-text { font-size: 13.5px; min-height: 64px; }
          .kn-portrait svg { width: 52px; height: 52px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .kn-box, .kn-caret, .kn-next { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
