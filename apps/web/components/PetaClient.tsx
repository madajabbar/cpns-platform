"use client";

import { useState } from "react";
import Link from "next/link";
import { PRODUCT_NAME } from "../lib/brand";
import LegalFooter from "../components/LegalFooter";

type NodeState = "selesai" | "aktif" | "berikutnya" | "terkunci" | "bos" | "tujuan";

interface PetaNode {
  id: number;
  nama: string;
  sub: string;
  status: NodeState;
  miring: boolean;
  tag: string;
  judul: string;
  deskripsi: string;
  materi: string[];
  progres: number; // 0..100
  meta: string[];
  cta?: { label: string; href: string };
  kak: string;
}

// Posisi simpul di papan (x% , y%) sesuai rute berkelok.
// Pola ular kiri-kanan: simpul berurutan berselang-seling kiri/kanan
// (selisih x ≥90px) dan se-kolom dipisah vertikal ~83px di papan mobile,
// sehingga bounding-box simpul tak pernah saling tumpuk.
const POS: Record<number, [number, number]> = {
  1: [14, 84],
  2: [86, 72],
  3: [14, 58],
  4: [86, 44],
  5: [14, 30],
  6: [55, 18],
  7: [50, 88],
};

const NODES: PetaNode[] = [
  {
    id: 1,
    nama: "Pelabuhan Awal",
    sub: "Wilayah Awal · Selesai",
    status: "selesai",
    miring: true,
    tag: "Wilayah Awal · Bab Selesai",
    judul: "Pelabuhan Awal",
    deskripsi:
      "Titik awal perjalananmu. Kamu belajar cara bertanding, membaca rute, dan mengenal medan SKD. Semua fondasi diletakkan di sini.",
    materi: ["Etika perjalanan & tata tertib", "Pengenalan format SKD", "Strategi dasar serangan"],
    progres: 100,
    meta: ["20 dari 20 soal", "+80 XP"],
    cta: { label: "Ulangi Bab →", href: "/main" },
    kak: "Pelabuhan Awal sudah kamu taklukkan penuh. Fondasimu kuat, Petualang.",
  },
  {
    id: 2,
    nama: "Hutan Wawasan",
    sub: "TWK · Selesai",
    status: "selesai",
    miring: true,
    tag: "Wilayah TWK · Bab Selesai",
    judul: "Hutan Wawasan",
    deskripsi:
      "Belantara wawasan kebangsaan: Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika. Kamu telah menyeberanginya tanpa tersesat.",
    materi: ["Pancasila", "UUD 1945 & NKRI", "Bhinneka Tunggal Ika"],
    progres: 100,
    meta: ["30 dari 30 soal", "+240 XP"],
    cta: { label: "Ulangi Bab →", href: "/battle?mode=drill&subtes=TWK" },
    kak: "Hutan Wawasan telah kau lintasi penuh. Wawasan kebangsaanmu makin kokoh.",
  },
  {
    id: 3,
    nama: "Pegunungan Logika",
    sub: "TIU · Kamu di sini",
    status: "aktif",
    miring: false,
    tag: "Wilayah TIU · Bab Aktif",
    judul: "Pegunungan Logika",
    deskripsi:
      "Medan terjal buat otakmu: pola bilangan, analogi, dan hitung cepat. Kamu sudah melewati separuh tanjakan — dua pos lagi menuju puncak.",
    materi: ["Deret & pola bilangan", "Analogi, silogisme & logika verbal", "Aritmetika cepat & perbandingan"],
    progres: 60,
    meta: ["18 dari 30 soal", "Kombo ×10 tercapai", "+120 XP per bos"],
    cta: { label: "Lanjut Battle TIU →", href: "/battle?mode=drill&subtes=TIU" },
    kak: "Kamu sedang di Pegunungan Logika (Wilayah TIU) — simpul yang berdenyut itu. Selesaikan bab ini, lalu kita menyeberang ke Pasar Karakter (TKP) sebelum menghadapi Gerbang Bos Try Out.",
  },
  {
    id: 4,
    nama: "Pasar Karakter",
    sub: "TKP · Berikutnya",
    status: "berikutnya",
    miring: false,
    tag: "Wilayah TKP · Bab Berikutnya",
    judul: "Pasar Karakter",
    deskripsi:
      "Kesempatan menunjukkan karakter: pelayanan publik, jejaring sosial, profesionalisme, dan sosio-kultural.",
    materi: ["Pelayanan publik", "Jejaring sosial", "Profesionalisme & sosio-kultural"],
    progres: 0,
    meta: ["Terbuka setelah TIU"],
    kak: "Setelah Pegunungan Logika, kita menyeberang ke Pasar Karakter (TKP). Simpul ini terbuka begitu bab TIU selesai.",
  },
  {
    id: 5,
    nama: "Jembatan SKD",
    sub: "Rute Menuju Gerbang · Terkunci",
    status: "terkunci",
    miring: false,
    tag: "Rute Menuju Gerbang · Terkunci",
    judul: "Jembatan SKD",
    deskripsi:
      "Jembatan yang menyatukan ketiga wilayah. Di sinilah simulasi paket utuh SKD disiapkan sebelum melawan bos.",
    materi: ["Simulasi SKD paket utuh"],
    progres: 0,
    meta: ["3 paket simulasi", "Terkunci"],
    kak: "Jembatan SKD masih terkunci. Buka wilayah-wilayah sebelumnya dulu, lalu kita menyeberang bersama.",
  },
  {
    id: 6,
    nama: "Gerbang Bos",
    sub: "Multi-Fase",
    status: "bos",
    miring: false,
    tag: "Gerbang Bos · Multi-Fase",
    judul: "Gerbang Bos Try Out",
    deskripsi:
      "Bos besar multi-fase: try out penuh yang menguji seluruh SKD sekaligus. Setiap fase adalah satu lapisan pertahanan.",
    materi: ["Try Out #1 — 110 soal", "Ambang lulus per gerbang"],
    progres: 33,
    meta: ["Fase bos: 1 dari 3 terbuka", "+500 XP bila tumbang"],
    cta: { label: "Lanjut Attack Bos →", href: "/battle?mode=boss&tryout=1" },
    kak: "Gerbang Bos Try Out menunggumu. Taklukkan ketiga fase untuk membuka Kota Formasi Impian.",
  },
  {
    id: 7,
    nama: "Kota Formasi",
    sub: "Tujuan Akhir",
    status: "tujuan",
    miring: false,
    tag: "Tujuan Akhir",
    judul: "Kota Formasi Impian",
    deskripsi:
      "Tempat semua perjuanganmu bermuara: menemukan formasi CPNS yang cocok dengan jurusanmu.",
    materi: ["Matcher jurusan", "28.683 formasi resmi SSCASN 2026"],
    progres: 0,
    meta: ["Berburu Formasi 2026"],
    cta: { label: "Berburu Formasi 2026 →", href: "/formasi" },
    kak: "Di ujung rute menanti Kota Formasi Impian. Mari berburu formasimu, Petualang.",
  },
];

export default function PetaClient() {
  const [selected, setSelected] = useState<number>(3);
  const node = NODES.find((n) => n.id === selected)!;

  // Status & titik.
  const st = (n: PetaNode) => {
    if (n.status === "selesai") return { c: "#14665f", st: "LULUS" };
    if (n.status === "aktif") return { c: "#c2502e", st: "KAMU DI SINI" };
    if (n.status === "berikutnya") return { c: "#d9a441", st: "BERIKUTNYA" };
    if (n.status === "terkunci") return { c: "#a2927e", st: "TERKUNCI" };
    if (n.status === "bos") return { c: "#33241a", st: "BOS MULTI-FASE" };
    return { c: "#c2502e", st: "TUJUAN AKHIR" };
  };

  const diam = (n: PetaNode) => (n.status === "aktif" ? 56 : n.status === "bos" ? 66 : 48);

  return (
    <main className="peta">
      <header className="peta-nav">
        <div className="container peta-nav-inner">
          <Link href="/" className="peta-brand">
            <img src="/art/vidya-icon.png" alt="" className="peta-brand-icon" />
            {PRODUCT_NAME}
          </Link>
          <nav className="dn-links" aria-label="Navigasi utama">
            <Link href="/dunia">Dunia</Link>
            <Link href="/formasi">Formasi</Link>
            <Link href="/peta-perjalanan" aria-current="page">Peta</Link>
          </nav>
          <div className="dn-navcta">
            <Link href="/masuk" className="dn-login">Masuk</Link>
            <Link href="/dunia" className="btn btn-primary dn-navbtn">Mulai</Link>
          </div>
        </div>
      </header>

      <section className="container peta-head">
        <span className="stamp">Dunia CPNS · Rute SKD</span>
        <h1 className="display peta-h1">Peta Perjalanan</h1>
        <p className="peta-lead">
          Rute belajarmu tergambar seperti peta Nusantara: tiap wilayah adalah satu bab, tiap pos yang selesai tercap stempel, dan di ujung rute menanti gerbang bos try out multi-fase. Ketuk simpul mana pun untuk melihat isi babnya.
        </p>
      </section>

      <section className="container peta-share">
        <div className="panel peta-nara" role="status" aria-live="polite">
          <img src="/art/kak-nara.jpg" alt="" className="peta-nara-avatar" />
          <div className="peta-nara-bubble">
            <div className="hand peta-nara-name">Kak Nara, pemandu petamu:</div>
            <p className="peta-nara-text">{node.kak}</p>
          </div>
        </div>
      </section>

      <section className="container peta-body">
        <div className="peta-board" id="peta-board">
          <svg
            className="peta-route"
            viewBox="0 0 800 520"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M112 437 C250 420 480 400 688 374 C560 350 300 330 112 302 C280 275 520 255 688 229 C540 200 300 180 112 156 C220 130 340 108 440 94 C440 200 420 340 400 458"
              fill="none"
              stroke="#c2502e"
              strokeWidth="3"
              strokeDasharray="10 9"
              strokeLinecap="round"
            />
          </svg>

          {NODES.map((n) => {
            const [x, y] = POS[n.id];
            const s = st(n);
            const d = diam(n);
            const isSel = n.id === selected;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelected(n.id)}
                aria-pressed={isSel}
                aria-label={`${n.judul} — ${s.st}`}
                className={`peta-node peta-node-${n.status}${isSel ? " peta-node-selected" : ""}`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                {n.status === "aktif" && (
                  <span className="peta-pulse" aria-hidden="true" />
                )}
                <span className="peta-dot" style={{ width: d, height: d, background: s.c }} />
                <span className="peta-label" style={{ color: n.status === "aktif" ? "#c2502e" : "inherit" }}>
                  {n.nama}
                  {n.sub && <span className="peta-sub">{n.sub}</span>}
                </span>
                <span className="peta-stamp" style={n.miring ? { transform: "rotate(-10deg)" } : undefined}>
                  {s.st}
                </span>
              </button>
            );
          })}
        </div>

        <div className="peta-detail">
          <span className="badge badge-live">{node.tag}</span>
          <h2 className="display peta-detail-t">{node.judul}</h2>
          <p className="peta-detail-d">{node.deskripsi}</p>
          <ul className="peta-materi">
            {node.materi.map((m) => (
              <li key={m}>
                <span className="peta-diamond" aria-hidden="true" />
                {m}
              </li>
            ))}
          </ul>
          <div className="peta-progres">
            <span className="peta-progres-bar" style={{ width: `${node.progres}%` }} />
          </div>
          <div className="peta-meta">
            {node.meta.map((m) => (
              <span key={m} className="chip">{m}</span>
            ))}
          </div>
          {node.status === "bos" && (
            <div className="peta-fase">
              <span>Fase bos: 1 dari 3 terbuka</span>
              <span className="peta-pips" aria-hidden="true">
                <i className="on" /><i /><i />
              </span>
            </div>
          )}
          {node.cta ? (
            <Link href={node.cta.href} className="btn btn-primary peta-cta">{node.cta.label}</Link>
          ) : (
            <span className="peta-cta peta-cta-locked">Terkunci</span>
          )}
          <p className="peta-gratis">semua bab terbuka gratis, tanpa gerbang berbayar</p>
        </div>
      </section>

      <section className="container peta-legend">
        <h3 className="peta-legend-t">Legenda rute</h3>
        <ul className="peta-legend-list">
          <li><i className="dot" style={{ background: "#14665f" }} />Selesai, berstempel LULUS</li>
          <li><i className="dot" style={{ background: "#c2502e" }} />Bab aktif (berdenyut)</li>
          <li><i className="dot" style={{ background: "#d9a441" }} />Bab berikutnya</li>
          <li><i className="dot" style={{ background: "#a2927e" }} />Masih terkunci</li>
          <li><i className="dot" style={{ background: "#33241a" }} />Gerbang bos try out multi-fase</li>
        </ul>
      </section>

      <footer className="peta-footer">
        <LegalFooter />
      </footer>

      <style>{`
        .peta { min-height: 100vh; overflow-x: hidden; }
        .peta-nav { border-bottom: var(--bw) solid var(--line); background: color-mix(in srgb, var(--panel) 86%, transparent); }
        .peta-nav-inner { display: flex; align-items: center; gap: 24px; padding-top: 14px; padding-bottom: 14px; }
        .peta-brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 18px; color: var(--ink); }
        .peta-brand-icon { width: 26px; height: 26px; border-radius: 7px; display: block; }
        .dn-links { display: flex; gap: 22px; }
        .dn-links a { color: var(--muted); font-size: 14px; font-weight: 600; }
        .dn-links a:hover { color: var(--a); }
        .dn-links a[aria-current="page"] { color: var(--a); }
        .dn-navcta { margin-left: auto; display: flex; align-items: center; gap: 12px; }
        .dn-login { color: var(--ink); font-size: 14px; font-weight: 700; }
        .dn-login:hover { color: var(--a); }
        .dn-navbtn { padding: 9px 18px; font-size: 0.86rem; }
        @media (max-width: 760px) { .dn-links { display: none; } }

        .peta-head { padding-top: 40px; }
        .peta-head .stamp { margin-bottom: 14px; }
        .peta-h1 { font-size: clamp(1.9rem, 4.5vw, 3rem); margin: 0 0 10px; }
        .peta-lead { max-width: 70ch; font-size: 0.95rem; line-height: 1.6; color: var(--muted); margin: 0; }

        .peta-share { padding-top: 20px; }
        .peta-nara { display: flex; gap: 16px; align-items: flex-start; padding: 20px; }
        .peta-nara-avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: var(--bw) solid var(--line); flex-shrink: 0; }
        .peta-nara-bubble { background: var(--panel2); border-radius: var(--bubble); padding: 12px 16px; flex: 1; }
        .peta-nara-name { margin: 0 0 2px; }
        .peta-nara-text { margin: 0; font-size: 0.92rem; line-height: 1.55; }

        .peta-body { display: grid; grid-template-columns: 1.65fr 0.95fr; gap: 24px; padding-top: 24px; align-items: start; }

        .peta-board {
          position: relative; border: var(--bw) dashed var(--line); border-radius: var(--radius);
          background: var(--panel); box-shadow: var(--shadow-card);
          aspect-ratio: 800 / 520; overflow: hidden;
        }
        .peta-route { position: absolute; inset: 0; width: 100%; height: 100%; }
        .peta-node {
          position: absolute; transform: translate(-50%, -50%);
          display: flex; flex-direction: column; align-items: center; gap: 4px;
          background: transparent; border: 0; cursor: pointer; padding: 0;
          font-family: var(--font-body); width: max-content;
        }
        .peta-node:focus-visible { outline: 3px solid var(--a); outline-offset: 3px; border-radius: 10px; }
        .peta-node-selected { outline: 3px solid #d9a441; outline-offset: 4px; border-radius: 12px; }
        .peta-dot { border-radius: 999px; border: 3px solid #fff8e9; box-shadow: 0 1px 4px rgba(0,0,0,.18); display: block; position: relative; }
        .peta-node-aktif .peta-dot, .peta-node-aktif .peta-label { }
        .peta-pulse {
          position: absolute; top: 50%; left: 50%; width: 96px; height: 96px;
          border-radius: 50%; border: 3px solid #c2502e; transform: translate(-50%, -50%);
          animation: petaPulse 1.7s ease-out infinite; pointer-events: none;
        }
        @keyframes petaPulse {
          0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0.9; }
          100% { transform: translate(-50%, -50%) scale(1.25); opacity: 0; }
        }
        .peta-stamp {
          border: 1.8px solid #c2502e; color: #c2502e; background: rgba(255,248,233,.88);
          font-size: .52rem; font-weight: 900; text-transform: uppercase; letter-spacing: .05em;
          padding: 1px 5px; border-radius: 3px; white-space: nowrap;
        }
        .peta-label {
          font-size: .68rem; font-weight: 800; color: var(--ink); text-align: center;
          background: var(--panel); border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px;
          max-width: 96px; line-height: 1.15; white-space: nowrap;
        }
        .peta-sub { display: block; font-size: .5rem; font-weight: 700; color: var(--muted); }

        .peta-detail {
          background: var(--panel); border: var(--bw) solid var(--line); border-radius: var(--radius);
          box-shadow: var(--shadow-card); padding: 22px;
        }
        .peta-detail-t { font-size: 1.6rem; margin: 10px 0 8px; }
        .peta-detail-d { font-size: 0.9rem; line-height: 1.55; color: var(--muted); margin: 0 0 14px; }
        .peta-materi { list-style: none; margin: 0 0 16px; padding: 0; display: flex; flex-direction: column; gap: 8px; }
        .peta-materi li { display: flex; align-items: center; gap: 10px; font-size: 0.88rem; color: var(--ink); }
        .peta-diamond {
          width: 8px; height: 8px; background: #c2502e; border: 1px solid #d9a441;
          transform: rotate(45deg); flex-shrink: 0; display: inline-block;
        }
        .peta-progres { height: 10px; border-radius: 999px; background: var(--panel2); overflow: hidden; margin-bottom: 14px; }
        .peta-progres-bar { display: block; height: 100%; background: #d9a441; border-radius: 999px; transition: width .4s ease; }
        .peta-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
        .peta-fase { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 0.85rem; color: var(--ink); margin-bottom: 16px; }
        .peta-pips { display: inline-flex; gap: 4px; }
        .peta-pips i { width: 26px; height: 9px; border-radius: 3px; background: var(--panel2); border: 1px solid var(--line); }
        .peta-pips i.on { background: #c2502e; border-color: #c2502e; }
        .peta-cta { margin-top: 4px; width: 100%; justify-content: center; }
        .peta-cta-locked {
          display: flex; background: var(--panel2); color: var(--muted);
          border: var(--bw) solid var(--line); padding: 12px 20px;
          border-radius: 999px; font-weight: 700; font-size: 0.9rem; cursor: not-allowed;
        }
        .peta-gratis { margin: 12px 0 0; font-size: 0.78rem; color: var(--muted); text-align: center; }

        .peta-legend { padding-top: 28px; }
        .peta-legend-t { font-size: 1rem; margin: 0 0 12px; color: var(--ink); }
        .peta-legend-list { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 10px 20px; }
        .peta-legend-list li { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: var(--muted); }
        .peta-legend-list .dot { width: 14px; height: 14px; border-radius: 50%; display: inline-block; }

        .peta-footer { border-top: var(--bw) solid var(--line); padding: 24px 20px 40px; margin-top: 32px; }

        @media (max-width: 900px) {
          .peta-body { grid-template-columns: 1fr; }
          .peta-board { aspect-ratio: 4 / 3.55; }
        }
        @media (max-width: 390px) {
          .peta-node { transform: translate(-50%, -50%) scale(0.68); }
          .peta-label { max-width: 82px; font-size: 0.6rem; }
          .peta-sub { display: none; }
          .peta-stamp { font-size: 0.46rem; }
        }
        @media (min-width: 391px) and (max-width: 900px) {
          .peta-node { transform: translate(-50%, -50%) scale(0.85); }
          .peta-sub { display: none; }
        }
      `}</style>
    </main>
  );
}
