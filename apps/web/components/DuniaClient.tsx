"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PRODUCT_NAME } from "../lib/brand";
import LegalFooter from "../components/LegalFooter";

type WorldKey = "cpns" | "utbk" | "pppk" | "inggris";

interface World {
  key: WorldKey;
  nama: string;
  badge: string;
  badgeType: "live" | "soon";
  desc: string;
  live: boolean;
  target?: string;
}

const WORLDS: World[] = [
  {
    key: "cpns",
    nama: "Dunia CPNS",
    badge: "Live · Gratis",
    badgeType: "live",
    desc: "Taklukkan SKD & SKB, lalu buru formasimu dari 28.683 formasi resmi SSCASN 2026 dengan matcher jurusan.",
    live: true,
    target: "/formasi",
  },
  {
    key: "utbk",
    nama: "Dunia UTBK-SNBT",
    badge: "Live · Gratis",
    badgeType: "live",
    desc: "Petualangan tes skolastik & literasi menuju kampus impian, dengan try out bos di tiap babaknya.",
    live: true,
    target: "/dunia/utbk",
  },
  {
    key: "pppk",
    nama: "Dunia PPPK",
    badge: "Segera Hadir",
    badgeType: "soon",
    desc: "Jalur pengabdian untuk guru & tenaga profesional. Gerbangnya sedang dibangun.",
    live: false,
  },
  {
    key: "inggris",
    nama: "Tes Bahasa Inggris",
    badge: "Segera Hadir",
    badgeType: "soon",
    desc: "Asah listening, reading, dan grammar sambil menjelajah negeri seberang.",
    live: false,
  },
];

const KAK_FALLBACK = "Ketuk kartu dunia untuk memilih. Dunia yang live langsung membawamu ke pencarian formasi atau battle.";

export default function DuniaClient() {
  const router = useRouter();
  const [selected, setSelected] = useState<WorldKey | null>(null);
  const [note, setNote] = useState<string>(KAK_FALLBACK);

  function choose(w: World) {
    setSelected(w.key);
    if (w.live && w.target) {
      const msg =
        w.key === "cpns"
          ? "Dunia CPNS dipilih — membawamu ke pencarian formasi 2026…"
          : "Dunia UTBK-SNBT dipilih — membawamu ke pintu battle…";
      setNote(msg);
      window.setTimeout(() => router.push(w.target!), 650);
    } else {
      setNote(`Dunia ${w.key === "pppk" ? "PPPK" : "Bahasa Inggris"} masih Segera Hadir — gerbangnya sedang dibangun Kak Nara. Dua dunia live tetap gratis semuanya.`);
    }
  }

  function onKey(w: World, e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(w);
    }
  }

  return (
    <main className="dn">
      <header className="dn-nav">
        <div className="container dn-nav-inner">
          <Link href="/" className="dn-brand">
            <img src="/art/vidya-icon.png" alt="" className="dn-brand-icon" />
            {PRODUCT_NAME}
          </Link>
          <nav className="dn-links" aria-label="Navigasi utama">
            <Link href="/dunia" aria-current="page">Dunia</Link>
            <Link href="/formasi">Formasi</Link>
            <Link href="/peta-perjalanan">Peta</Link>
          </nav>
          <div className="dn-navcta">
            <Link href="/masuk" className="dn-login">Masuk</Link>
            <Link href="/dunia" className="btn btn-primary dn-navbtn">Mulai</Link>
          </div>
        </div>
      </header>

      <section className="container dn-head">
        <span className="stamp">Langkah 1</span>
        <h1 className="display dn-h1">Pilih Duniamu</h1>
        <p className="dn-lead">
          Dua dunia sudah terbuka dan gratis semuanya. Dua lagi sedang disiapkan Kak Nara — ditandai Segera Hadir.
        </p>
      </section>

      <section className="container dn-grid">
        {WORLDS.map((w) => (
          <article
            key={w.key}
            role="button"
            tabIndex={0}
            aria-pressed={selected === w.key}
            onClick={() => choose(w)}
            onKeyDown={(e) => onKey(w, e)}
            className={`dn-card dn-card-${w.badgeType}${selected === w.key ? " dn-card-selected" : ""}`}
            style={{ opacity: w.live ? 1 : undefined }}
          >
            <div className={`dn-icon dn-icon-${w.key}`}>
              <WorldIcon k={w.key} />
            </div>
            <h2 className="display dn-card-t">{w.nama}</h2>
            <span className={w.badgeType === "live" ? "badge badge-live" : "badge badge-soon"}>{w.badge}</span>
            <p className="dn-card-d">{w.desc}</p>
            {w.live ? (
              <span className="dn-card-cta">
                Masuk dunia ini <span aria-hidden="true">→</span>
              </span>
            ) : (
              <span className="dn-card-soon">Gerbang sedang dibangun Kak Nara</span>
            )}
          </article>
        ))}
      </section>

      <section className="container">
        <div className="panel dn-nara" role="status" aria-live="polite">
          <img src="/art/kak-nara.jpg" alt="" className="dn-nara-avatar" />
          <div className="dn-nara-bubble">
            <div className="hand dn-nara-name">Kak Nara:</div>
            <p className="dn-nara-text">{note}</p>
          </div>
        </div>
      </section>

      <footer className="dn-footer">
        <LegalFooter />
      </footer>

      <style>{`
        .dn { min-height: 100vh; overflow-x: hidden; }

        /* Navbar */
        .dn-nav { border-bottom: var(--bw) solid var(--line); background: color-mix(in srgb, var(--panel) 86%, transparent); backdrop-filter: blur(6px); }
        .dn-nav-inner { display: flex; align-items: center; gap: 24px; padding-top: 14px; padding-bottom: 14px; }
        .dn-brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 18px; color: var(--ink); }
        .dn-brand-icon { width: 26px; height: 26px; border-radius: 7px; display: block; }
        .dn-links { display: flex; gap: 22px; }
        .dn-links a { color: var(--muted); font-size: 14px; font-weight: 600; }
        .dn-links a:hover { color: var(--a); }
        .dn-links a[aria-current="page"] { color: var(--a); }
        .dn-navcta { margin-left: auto; display: flex; align-items: center; gap: 12px; }
        .dn-login { color: var(--ink); font-size: 14px; font-weight: 700; }
        .dn-login:hover { color: var(--a); }
        .dn-navbtn { padding: 9px 18px; font-size: 0.86rem; }

        /* Kepala */
        .dn-head { padding-top: 40px; padding-bottom: 8px; }
        .dn-head .stamp { margin-bottom: 14px; }
        .dn-h1 { font-size: clamp(1.9rem, 4.5vw, 3rem); margin: 0 0 10px; }
        .dn-lead { max-width: 56ch; font-size: 0.95rem; line-height: 1.6; color: var(--muted); margin: 0; }

        /* Grid dunia */
        .dn-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; padding-top: 24px; }
        .dn-card {
          display: flex; flex-direction: column; align-items: flex-start; gap: 10px;
          background: var(--panel); border: var(--bw) dashed var(--line); border-radius: var(--radius);
          box-shadow: var(--shadow-card); padding: 24px; cursor: pointer; text-align: left;
          font-family: var(--font-body); color: var(--ink);
          transition: outline-color 0.12s ease, transform 0.12s ease;
        }
        .dn-card:focus-visible { outline: 3px solid var(--a); outline-offset: 3px; }
        .dn-card-selected { outline: 3px solid var(--a); outline-offset: 3px; }
        .dn-card:hover { transform: translateY(-2px); }
        .dn-card-soon { opacity: 0.75; }
        .dn-icon { width: 64px; height: 64px; border-radius: 16px; background: var(--panel2); display: grid; place-items: center; border: var(--bw) solid var(--line); }
        .dn-icon svg { width: 34px; height: 34px; display: block; }
        .dn-card-t { font-size: 1.55rem; margin: 2px 0 0; }
        .dn-card-d { font-size: 0.92rem; line-height: 1.55; color: var(--muted); margin: 0; flex: 1; }
        .dn-card-cta { font-weight: 800; font-size: 0.95rem; color: var(--a); }
        .dn-card-soon { font-size: 0.82rem; font-weight: 700; color: var(--muted); }

        /* Kak Nara */
        .dn-nara { display: flex; gap: 16px; align-items: flex-start; padding: 20px; margin-top: 28px; }
        .dn-nara-avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: var(--bw) solid var(--line); flex-shrink: 0; }
        .dn-nara-bubble { background: var(--panel2); border-radius: var(--bubble); padding: 12px 16px; flex: 1; }
        .dn-nara-name { margin: 0 0 2px; }
        .dn-nara-text { margin: 0; font-size: 0.92rem; line-height: 1.55; }

        /* Footer */
        .dn-footer { border-top: var(--bw) solid var(--line); padding: 24px 20px 40px; }

        /* Responsif */
        @media (max-width: 760px) {
          .dn-links { display: none; }
          .dn-grid { grid-template-columns: 1fr; }
          .dn-nara { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 390px) {
          .dn-card { padding: 20px; }
        }
      `}</style>
    </main>
  );
}

function WorldIcon({ k }: { k: WorldKey }) {
  const a = "#c2502e";
  const b = "#14665f";
  const c = "#d9a441";
  const ink = "#33241a";
  if (k === "cpns") {
    // Gulungan/piagam + pena
    return (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M6 8h16a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2V8z" fill={b} />
        <path d="M6 8h16a2 2 0 0 1 2 2v2H8V8" fill={a} />
        <rect x="10" y="14" width="9" height="1.6" rx="0.8" fill="#fff8e9" />
        <rect x="10" y="17.4" width="12" height="1.6" rx="0.8" fill="#fff8e9" opacity="0.85" />
        <rect x="10" y="20.8" width="7" height="1.6" rx="0.8" fill="#fff8e9" opacity="0.7" />
        <path d="M24 26V12l2-1 2 1v14h-4z" fill={c} />
      </svg>
    );
  }
  if (k === "utbk") {
    // Topi wisuda
    return (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M3 14l13-6 13 6-13 6-13-6z" fill={a} />
        <path d="M7 16.6V22c0 1.5 4 3 9 3s9-1.5 9-3v-5.4l-9 4.2-9-4.2z" fill={b} />
        <rect x="14.4" y="5.4" width="3.2" height="5.4" rx="1.2" fill={c} />
      </svg>
    );
  }
  if (k === "pppk") {
    // Ikon guru/buku
    return (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="5" y="4" width="22" height="24" rx="3" fill={b} />
        <path d="M9 9h14M9 14h14M9 19h9" stroke="#fff8e9" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="23" cy="22" r="3.2" fill={c} />
        <path d="M20.6 24.4l2.4 2.4 3.2-3.2" stroke="#2b2118" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  // inggris: globe
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#fff8e9" stroke={b} strokeWidth="1.8" />
      <ellipse cx="16" cy="16" rx="5.5" ry="12" stroke={b} strokeWidth="1.3" />
      <path d="M4.5 16h23" stroke={b} strokeWidth="1.3" />
      <circle cx="16" cy="16" r="2.2" fill={a} />
      <circle cx="10" cy="9" r="1.4" fill={c} />
      <circle cx="23" cy="23" r="1.4" fill={c} />
    </svg>
  );
}
