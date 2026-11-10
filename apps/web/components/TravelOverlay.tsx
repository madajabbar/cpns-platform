"use client";

import { useEffect } from "react";
import { sound } from "../lib/sound";

/**
 * Transisi perjalanan antar bab/node peta.
 * Fade + geser + bunyi gerbang. Induk yang memutuskan kapan navigate
 * (setTimeout di pemanggil); overlay murni presentasional.
 */
export default function TravelOverlay({ label, sublabel }: { label: string; sublabel?: string }) {
  useEffect(() => {
    sound.sfx("gate");
  }, []);

  return (
    <div className="tr-root" role="status" aria-label="Perjalanan">
      <div className="tr-gate" />
      <div className="tr-inner">
        <div className="tr-orb">◆</div>
        <div className="tr-label">{label}</div>
        {sublabel && <div className="tr-sub">{sublabel}</div>}
        <div className="tr-walk">···</div>
      </div>
      <style>{`
        .tr-root {
          position: fixed; inset: 0; z-index: 9998;
          background: linear-gradient(180deg, #0a0e1e 0%, #141a2e 55%, #0a0e1e 100%);
          display: flex; align-items: center; justify-content: center;
          font-family: system-ui, sans-serif;
          overflow: hidden;
          animation: trIn .45s ease;
        }
        .tr-gate {
          position: absolute; inset: 0;
          background:
            radial-gradient(90% 70% at 50% 40%, rgba(217,180,91,.14), rgba(0,0,0,0) 60%),
            linear-gradient(90deg, rgba(217,180,91,0) 0%, rgba(217,180,91,.35) 50%, rgba(217,180,91,0) 100%);
          animation: gatePulse 1.1s ease-in-out infinite;
        }
        .tr-inner { position: relative; text-align: center; color: #fff6e0; animation: trSlide .5s cubic-bezier(.22,.6,.25,1); }
        .tr-orb { font-size: 34px; color: #d9b45b; filter: drop-shadow(0 0 18px rgba(217,180,91,.7)); animation: orbSpin 2.4s linear infinite; }
        .tr-label { margin-top: 14px; font-size: 20px; font-weight: 800; letter-spacing: .5px; }
        .tr-sub { margin-top: 6px; font-size: 13px; color: #cbb478; }
        .tr-walk { margin-top: 18px; font-size: 15px; color: #8a7a5c; letter-spacing: 6px; animation: blink 1s step-end infinite; }
        @keyframes trIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes trSlide { from { opacity: 0; transform: translateY(26px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes gatePulse { 0%,100% { opacity: .5; } 50% { opacity: 1; } }
        @keyframes orbSpin { 0% { transform: rotate(0) scale(1); } 50% { transform: rotate(180deg) scale(1.12); } 100% { transform: rotate(360deg) scale(1); } }
        @keyframes blink { 50% { opacity: .25; } }
        @media (prefers-reduced-motion: reduce) {
          .tr-root, .tr-inner, .tr-gate, .tr-orb, .tr-walk { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
