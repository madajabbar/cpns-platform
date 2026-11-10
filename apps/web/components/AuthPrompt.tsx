"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  border: "#eef1f6",
  gold: "#b6892f",
};

/**
 * Gerbang login untuk aksi yang WAJIB akun (mulai battle, simpan tracker, checkout).
 * Menampilkan dialog Kak Nara singkat tentang manfaat akun, lalu mengarahkan
 * pengguna tamu ke /masuk?kembali=<tujuan> — setelah login mereka kembali ke tujuan.
 */
export default function AuthPrompt({
  target,
  onClose,
  intro = "Untuk aksi ini kamu perlu akun, Pejuang.",
}: {
  target: string;
  onClose: () => void;
  intro?: string;
}) {
  const router = useRouter();

  function goLogin() {
    router.push(`/masuk?kembali=${encodeURIComponent(target)}`);
  }

  return (
    <div className="ap-root" role="dialog" aria-modal="true" aria-label="Butuh akun">
      <div className="ap-card">
        <div className="ap-portrait">
          <img src="/art/kak-nara.jpg" alt="Kak Nara" width="64" height="64" />
        </div>
        <div className="ap-h">{intro}</div>
        <p className="ap-p">
          Dengan akun, progresmu tersimpan aman di server, kamu bisa tampil di papan
          peringkat, dan menuntaskan misi harian. Data lamaran & latihanmu tetap
          berpindah ikut akun.
        </p>
        <ul className="ap-list">
          <Benefit>Progres tersimpan di server</Benefit>
          <Benefit>Papan peringkat & misi harian</Benefit>
          <Benefit>Lanjut dari mana pun kamu tinggalkan</Benefit>
        </ul>
        <div className="ap-actions">
          <button type="button" className="ap-btn ap-primary" onClick={goLogin}>
            Masuk untuk lanjut
          </button>
          <button type="button" className="ap-btn ap-ghost" onClick={onClose}>
            Nanti saja
          </button>
        </div>
      </div>

      <style>{`
        .ap-root {
          position: fixed; inset: 0; z-index: 9990;
          background: rgba(4,6,16,.62);
          display: flex; align-items: center; justify-content: center;
          padding: 20px; box-sizing: border-box;
          font-family: system-ui, sans-serif;
        }
        .ap-card {
          width: min(420px, 100%);
          background: #fff; border-radius: 20px;
          padding: 24px; box-shadow: 0 24px 60px rgba(0,0,0,.35);
          border: 1px solid rgba(255,255,255,.18);
        }
        .ap-portrait img {
          width: 64px; height: 64px; object-fit: cover; object-position: center 18%;
          border-radius: 12px; border: 2px solid ${C.gold};
        }
        .ap-h { margin-top: 14px; font-size: 18px; font-weight: 800; color: ${C.text}; }
        .ap-p { margin: 8px 0 0; font-size: 14px; line-height: 1.55; color: ${C.sub}; }
        .ap-list { margin: 14px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
        .ap-li { font-size: 13.5px; color: ${C.text}; display: flex; gap: 8px; align-items: flex-start; }
        .ap-check { color: #22a06b; font-weight: 800; }
        .ap-actions { margin-top: 22px; display: flex; gap: 10px; flex-wrap: wrap; }
        .ap-btn {
          flex: 1; padding: 11px 14px; border-radius: 12px;
          font-size: 14px; font-weight: 700; cursor: pointer; border: 1px solid transparent;
        }
        .ap-primary { background: ${C.accent}; color: #fff; }
        .ap-primary:hover { filter: brightness(1.05); }
        .ap-ghost { background: #fff; color: ${C.text}; border-color: ${C.border}; }
        .ap-ghost:hover { border-color: ${C.accent}; color: ${C.accent}; }
        @media (max-width: 430px) {
          .ap-card { padding: 20px; }
          .ap-btn { font-size: 13px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ap-card { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

function Benefit({ children }: { children: ReactNode }) {
  return (
    <li className="ap-li">
      <span className="ap-check">✓</span>
      <span>{children}</span>
    </li>
  );
}
