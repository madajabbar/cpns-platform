"use client";

import Link from "next/link";
import { PRODUCT_NAME } from "../lib/brand";
import LegalFooter from "../components/LegalFooter";
import DonationButton from "../components/DonationButton";

export default function LandingClient() {
  return (
    <main className="land">
      {/* ── Navbar ─────────────────────────────── */}
      <header className="land-nav">
        <div className="container land-nav-inner">
          <Link href="/" className="land-brand">
            <img src="/art/vidya-icon.png" alt="" className="land-brand-icon" />
            {PRODUCT_NAME}
          </Link>
          <nav className="land-links" aria-label="Navigasi utama">
            <Link href="/dunia">Dunia</Link>
            <Link href="/formasi">Formasi</Link>
            <Link href="/peta-perjalanan">Peta</Link>
          </nav>
          <div className="land-navcta">
            <Link href="/masuk" className="land-login">Masuk</Link>
            <Link href="/dunia" className="btn btn-primary land-navbtn">Mulai</Link>
          </div>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────── */}
      <section className="container land-hero">
        <div className="land-hero-text">
          <span className="stamp">Gratis Semuanya</span>
          <h1 className="display land-h1">
            The Journey of <em>Vidya</em>
          </h1>
          <p className="display land-tagline">Semua Ilmu, Satu Petualangan.</p>
          <p className="land-lead">
            Belajar CPNS dan UTBK-SNBT sambil berpetualang: tiap soal adalah satu
            giliran serangan, tiap try out adalah bos multi-fase yang harus kamu
            taklukkan. Ditemani Kak Nara di sepanjang jalan.
          </p>
          <div className="land-ctarow">
            <Link href="/dunia" className="btn btn-primary">Mulai Petualangan →</Link>
            <Link href="/peta-perjalanan" className="btn btn-secondary">Lihat Peta Perjalanan</Link>
            <Link href="/formasi" className="btn btn-secondary">Cari Formasi 2026</Link>
          </div>
          <p className="land-note">— semuanya terbuka. Tinggal main & belajar!</p>
        </div>

        <div className="land-hero-art-frame">
          <HeroMap />
        </div>
      </section>

      {/* ── Banner GRATIS SEMUANYA ─────────────── */}
      <section className="container">
        <div className="land-freebanner">
          <div className="display land-free-title">GRATIS SEMUANYA</div>
          <p className="land-free-sub">
            Semua dunia, semua soal, semua try out — terbuka untuk semua petualang.
            Login hanya untuk menyimpan progres permainanmu.
          </p>
        </div>
      </section>

      {/* ── Tiga statistik ─────────────────────── */}
      <section className="container land-statsgrid">
        <StatCard
          v="28.683"
          d="Formasi CPNS 2026 resmi SSCASN, bisa dicari & dicocokkan dengan jurusanmu"
        />
        <StatCard
          v="2 Dunia"
          d="CPNS dan UTBK-SNBT sudah live, dua dunia lagi menyusul"
        />
        <StatCard
          v="1 Soal"
          d="= 1 giliran serangan. Try out = bos multi-fase"
        />
      </section>

      {/* ── Kartu Kak Nara ─────────────────────── */}
      <section className="container">
        <div className="panel land-nara">
          <img src="/art/kak-nara.jpg" alt="" className="land-nara-avatar" />
          <div className="land-nara-bubble">
            <div className="hand land-nara-name">Kak Nara:</div>
            <p className="land-nara-text">
              Halo, Petualang! Aku yang akan menemanimu. Kita mulai dari memilih
              dunia, lalu berburu formasi yang cocok dengan jurusanmu. Siap?
            </p>
          </div>
        </div>
        <div className="motif-band land-band" aria-hidden="true" />
      </section>

      {/* ── Footer ──────────────────────────────── */}
      <footer className="land-footer">
        <DonationButton />
        <LegalFooter />
        <div className="land-disc">
          {PRODUCT_NAME} bukan situs resmi BKN. Pendaftaran CPNS hanya di sscasn.bkn.go.id.
        </div>
      </footer>

      <style>{`
        .land {
          min-height: 100vh;
          overflow-x: hidden;
        }

        /* Navbar */
        .land-nav {
          border-bottom: var(--bw) solid var(--line);
          background: color-mix(in srgb, var(--panel) 86%, transparent);
          backdrop-filter: blur(6px);
        }
        .land-nav-inner {
          display: flex;
          align-items: center;
          gap: 24px;
          padding-top: 14px;
          padding-bottom: 14px;
        }
        .land-brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 18px; color: var(--ink); }
        .land-brand-icon { width: 26px; height: 26px; border-radius: 7px; display: block; }
        .land-links { display: flex; gap: 22px; }
        .land-links a { color: var(--muted); font-size: 14px; font-weight: 600; }
        .land-links a:hover { color: var(--a); }
        .land-navcta { margin-left: auto; display: flex; align-items: center; gap: 12px; }
        .land-login { color: var(--ink); font-size: 14px; font-weight: 700; }
        .land-login:hover { color: var(--a); }
        .land-navbtn { padding: 9px 18px; font-size: 0.86rem; }

        /* Hero */
        .land-hero {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 22px;
          align-items: center;
          padding: 34px 30px;
        }
        .land-hero-text .stamp { margin-bottom: 14px; }
        .land-h1 {
          font-size: clamp(2.4rem, 6vw, 4.3rem);
          margin: 0 0 6px;
          color: var(--ink);
        }
        .land-h1 em {
          font-style: italic;
          font-weight: 600;
          color: var(--a);
        }
        .land-tagline {
          font-size: clamp(1.15rem, 2.6vw, 1.5rem);
          color: var(--muted);
          margin: 0 0 18px;
        }
        .land-lead {
          font-size: 0.95rem;
          line-height: 1.6;
          color: var(--muted);
          margin: 0 0 22px;
          max-width: 52ch;
        }
        .land-ctarow { display: flex; flex-wrap: wrap; gap: 12px; }
        .land-note { font-size: 0.88rem; line-height: 1.6; color: var(--muted); margin: 14px 0 0; }

        .land-hero-art-frame {
          border: var(--bw) dashed var(--line);
          border-radius: var(--radius);
          background: var(--panel2);
          padding: 14px;
        }
        .land-hero-art-frame svg { width: 100%; height: auto; display: block; }

        /* Banner gratis */
        .land-freebanner {
          background: var(--b);
          color: var(--on-a);
          border-radius: var(--radius);
          padding: 26px 28px;
        }
        .land-free-title { font-size: 1.35rem; margin: 0 0 6px; }
        .land-free-sub { margin: 0; font-size: 0.92rem; line-height: 1.6; opacity: 0.95; }

        /* Statistik */
        .land-statsgrid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .land-stat {
          background: var(--panel);
          border: var(--bw) solid var(--line);
          border-radius: var(--radius);
          box-shadow: var(--shadow-card);
          padding: 22px 20px;
        }
        .land-stat-v {
          font-family: var(--font-display);
          font-weight: 900;
          font-size: 1.7rem;
          color: var(--a);
          margin: 0 0 6px;
        }
        .land-stat-d { font-size: 0.92rem; line-height: 1.55; color: var(--muted); margin: 0; }

        /* Kak Nara */
        .land-nara {
          display: flex;
          gap: 16px;
          align-items: flex-start;
          padding: 20px;
        }
        .land-nara-avatar {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          object-fit: cover;
          border: var(--bw) solid var(--line);
          flex-shrink: 0;
        }
        .land-nara-bubble {
          background: var(--panel2);
          border-radius: var(--bubble);
          padding: 12px 16px;
          flex: 1;
        }
        .land-nara-name { margin: 0 0 2px; }
        .land-nara-text { margin: 0; font-size: 0.92rem; line-height: 1.55; }
        .land-band { margin-top: 18px; }

        /* Footer */
        .land-footer {
          border-top: var(--bw) solid var(--line);
          padding: 24px 20px 40px;
          text-align: center;
        }
        .land-disc { font-size: 0.78rem; color: var(--muted); line-height: 1.6; margin-top: 12px; }

        /* ── Responsif (breakpoint mobile 760px) ── */
        @media (max-width: 760px) {
          .land-hero {
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 24px 20px;
          }
          .land-links { display: none; }
          .land-statsgrid { grid-template-columns: 1fr; }
          .land-nara { flex-direction: column; align-items: flex-start; }
          .land-freebanner { padding: 20px 18px; }
        }

        /* Pastikan tidak ada overflow horizontal di 390px */
        @media (max-width: 390px) {
          .land-ctarow .btn { width: 100%; }
        }
      `}</style>
    </main>
  );
}

function StatCard({ v, d }: { v: string; d: string }) {
  return (
    <div className="land-stat">
      <div className="land-stat-v">{v}</div>
      <p className="land-stat-d">{d}</p>
    </div>
  );
}

/** Ilustrasi peta papirus (hero) — gaya & palet konsisten arah Peta Nusantara. */
function HeroMap() {
  return (
    <svg viewBox="0 0 520 360" role="img" aria-label="Ilustrasi peta Nusantara berisi rute perjalanan belajar" xmlns="http://www.w3.org/2000/svg">
      {/* latar papirus */}
      <rect width="520" height="360" rx="18" fill="#f7ead0" />

      {/* garis serat tipis */}
      <path d="M0 60 H520 M0 130 H520 M0 210 H520 M0 290 H520" stroke="rgba(146,102,52,.08)" strokeWidth="1" />
      <path d="M60 0 V360 M150 0 V360 M300 0 V360 M430 0 V360" stroke="rgba(146,102,52,.06)" strokeWidth="1" />

      {/* daratan */}
      <path d="M70 250 C110 210 170 230 210 200 C250 170 300 180 330 150 C360 120 420 130 460 100 L470 320 C360 330 260 320 180 332 C130 340 90 320 70 300 Z" fill="#e9d3a8" stroke="#d8bd8d" strokeWidth="1.5" strokeDasharray="6 5" />

      {/* rute putus-putus */}
      <path d="M120 250 C180 200 220 240 280 190 C330 150 380 170 440 120" fill="none" stroke="#c2502e" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 10" />

      {/* simpul */}
      <circle cx="120" cy="250" r="10" fill="#14665f" stroke="#fff8e9" strokeWidth="3" />
      <circle cx="280" cy="190" r="10" fill="#14665f" stroke="#fff8e9" strokeWidth="3" />
      <circle cx="440" cy="120" r="12" fill="#c2502e" stroke="#fff8e9" strokeWidth="3" />
      <circle cx="440" cy="120" r="20" fill="none" stroke="#c2502e" strokeWidth="2" opacity=".4">
        <animate attributeName="r" values="14;24;14" dur="1.7s" repeatCount="indefinite" />
        <animate attributeName="opacity" values=".5;0;.5" dur="1.7s" repeatCount="indefinite" />
      </circle>

      {/* label simpul */}
      <text x="120" y="225" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7a5f49">Awal</text>
      <text x="280" y="165" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7a5f49">TWK</text>
      <text x="440" y="96" textAnchor="middle" fontSize="13" fontWeight="800" fill="#c2502e">TIU</text>

      {/* tinta stempel */}
      <g transform="rotate(-8 390 300)">
        <rect x="330" y="282" width="120" height="36" rx="18" fill="none" stroke="#c2502e" strokeWidth="2" strokeDasharray="5 4" />
        <text x="390" y="306" textAnchor="middle" fontSize="15" fontWeight="900" letterSpacing="2" fill="#c2502e">LULUS</text>
      </g>

      {/* kompas */}
      <g transform="translate(470 310)">
        <circle r="26" fill="#fff8e9" stroke="#d8bd8d" strokeWidth="1.5" />
        <path d="M0 -18 L6 8 L0 3 L-6 8 Z" fill="#c2502e" />
        <text y="-32" textAnchor="middle" fontSize="12" fontWeight="700" fill="#7a5f49">U</text>
      </g>
    </svg>
  );
}
