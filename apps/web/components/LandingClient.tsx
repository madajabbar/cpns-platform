"use client";

import Link from "next/link";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "../lib/brand";
import { TRACK_META, isLive } from "../lib/tracks";
import { PlayerPejuang, BossTryOut } from "../components/Sprites";
import LegalFooter from "../components/LegalFooter";

export default function LandingClient() {
  return (
    <main className="land">
      {/* ── Navbar ─────────────────────────────── */}
      <header className="land-nav">
        <Link href="/" className="land-brand">
          <img src="/art/vidya-icon.png" alt="" className="land-brand-icon" />
          {PRODUCT_NAME}
        </Link>
        <nav className="land-links" aria-label="Navigasi utama">
          <a href="#cara-main">Cara Main</a>
          <a href="#fitur">Fitur</a>
          <Link href="/formasi">Formasi</Link>
          <Link href="/dunia">Dunia</Link>
          <Link href="/battle?mode=boss">Try Out</Link>
        </nav>
        <div className="land-navcta">
          <Link href="/masuk" className="land-login">Masuk</Link>
          <Link href="/main" className="land-cta">Mulai Petualangan</Link>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────── */}
      <section className="land-hero">
        <div className="land-hero-text">
          <div className="land-frame">Platform belajar sambil berpetualang</div>
          <div className="land-eyebrow">{PRODUCT_TAGLINE}</div>
          <h1 className="land-h1">Lolos CPNS, Rasanya Seperti Menamatkan JRPG.</h1>
          <p className="land-sub">
            Pilih formasi dari data resmi, berlatih SKD di tiga menara, dan taklukkan
            bos try out 110 soal — perjalananmu menuju NIP dimulai dari sini.
          </p>
          <div className="land-ctarow">
            <Link href="/main" className="land-cta land-cta-lg">Mulai Petualangan</Link>
            <Link href="/formasi" className="land-cta2 land-cta-lg">Cek Formasi Gratis</Link>
          </div>
          <div className="land-trust">Data formasi resmi 2024 • Bukan situs BKN</div>
        </div>
        <div className="land-hero-art">
          <img src="/art/battle-tiu-golem.jpg" alt="Ilustrasi pertempuran JRPG Golem Deret" />
        </div>
      </section>

      {/* ── Strip statistik ─────────────────────── */}
      <section className="land-stats">
        <Stat v="8.401" l="Formasi Terpetakan" />
        <Stat v="110" l="Soal Try Out" />
        <Stat v="3" l="Menara SKD" />
        <Stat v="100%" l="Gratis untuk Mulai" />
      </section>

      {/* ── Cara Main ───────────────────────────── */}
      <section className="land-section" id="cara-main">
        <h2 className="land-h2">Cara Main</h2>
        <p className="land-lead">Tiga langkah menuju NIP.</p>
        <div className="land-cards">
          <Card n="01" t="Pilih Formasimu" d="Masukkan jurusan — matcher menampilkan formasi Exact, Rumpun, dan Terbuka dari data resmi 2024." />
          <Card n="02" t="Berlatih di Tiga Menara" d="TWK, TIU, dan TKP — masing-masing 10 soal. Kalahkan ambang untuk membuka gerbang." />
          <Card n="03" t="Taklukkan Bos Try Out 110 Soal" d="Gabungkan ketiga gerbang dalam satu pertempuran bos besar. Lulus semua = siap mendaftar." />
        </div>
      </section>

      {/* ── Fitur ──────────────────────────────── */}
      <section className="land-section" id="fitur">
        <h2 className="land-h2">Fitur</h2>
        <p className="land-lead">Senjata untuk berjuang lebih cerdas.</p>
        <div className="land-cards">
          <Card t="Matcher Jurusan" d="Exact, Rumpun, Terbuka — kecocokan jurusanmu dengan formasi diterjemahkan otomatis." />
          <Card t="Tracker Formasi" d="Simpan hingga 3 formasi pilihan, tandai status lamaran, dan pantau kuotanya." />
          <Card t="Battle JRPG" d="HP, kombo, dan skill. Setiap jawaban benar menyerang musuh; salah berarti menerima serangan." />
        </div>
      </section>

      {/* ── Pilih Duniamu (platform) ─────────────── */}
      <section className="land-section" id="pilih-dunia">
        <h2 className="land-h2">Pilih Duniamu</h2>
        <p className="land-lead">Satu akun, satu karakter, banyak dunia belajar.</p>
        <div className="land-cards">
          {TRACK_META.map((t) => (
            <Link key={t.slug} href="/dunia" className="land-card land-card-track">
              <div className="land-card-t">{t.nama}</div>
              <div className="land-card-d">{t.tagline}</div>
              <span className={isLive(t) ? "land-badge land-badge-live" : "land-badge land-badge-soon"}>
                {isLive(t) ? "Live" : "Segera Hadir"}
              </span>
            </Link>
          ))}
        </div>
        <div className="land-more">
          <Link href="/dunia" className="land-cta2">Lihat Semua Dunia</Link>
        </div>
      </section>

      {/* ── Panel cuplikan battle (gelap klasik) ── */}
      <section className="land-snap">
        <div className="snap-stage">
          <div className="snap-fighter">
            <PlayerPejuang size={120} />
            <HpBar pct={72} red={false} />
            <div className="snap-name">Pejuang · Lv 7</div>
          </div>
          <div className="snap-fighter">
            <BossTryOut phase="TIU" size={150} />
            <HpBar pct={46} red />
            <div className="snap-name">Golem Deret · TIU</div>
          </div>
        </div>
        <div className="snap-caption">
          Taklukkan bos Try Out 110 soal — kunci NIP-mu.
        </div>
      </section>

      {/* ── CTA penutup ─────────────────────────── */}
      <section className="land-close">
        <h2 className="land-close-h">Puncak NIP Menunggu.</h2>
        <p className="land-close-p">Semua gratis untuk memulai. Latih sekarang, raih formasi impianmu.</p>
        <Link href="/main" className="land-cta land-cta-lg">Mulai Petualangan</Link>
      </section>

      {/* ── Footer ──────────────────────────────── */}
      <footer className="land-footer">
        <LegalFooter />
        <div className="land-disc">{PRODUCT_NAME} bukan situs resmi BKN. Pendaftaran CPNS hanya di sscasn.bkn.go.id.</div>
      </footer>

      <style>{`
        .land {
          --gold: #b6892f;
          --gold-deep: #8f6a1f;
          --emerald: #0e8a5f;
          --ink: #16181d;
          --sub: #6e6e73;
          --bg-soft: #f5f5f7;
          --line: #e6e6eb;
          min-height: 100vh;
          background: #fff;
          color: var(--ink);
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          overflow-x: hidden;
        }
        .land a { text-decoration: none; }

        /* Navbar */
        .land-nav {
          position: sticky; top: 0; z-index: 40;
          display: flex; align-items: center; gap: 24px;
          padding: 14px clamp(16px, 4vw, 40px);
          background: rgba(255,255,255,.86);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--line);
        }
        .land-brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 19px; letter-spacing: .2px; color: var(--ink); }
        .land-brand-icon { width: 26px; height: 26px; border-radius: 7px; display: block; }
        .land-links { display: flex; gap: 22px; }
        .land-links a { color: var(--sub); font-size: 14px; font-weight: 500; }
        .land-links a:hover { color: var(--ink); }
        .land-navcta { margin-left: auto; display: flex; align-items: center; gap: 12px; }
        .land-login { color: var(--ink); font-size: 14px; font-weight: 600; }
        .land-cta {
          background: var(--gold); color: #fff; font-weight: 700;
          border-radius: 999px; padding: 9px 18px; font-size: 14px;
          display: inline-block; border: 1px solid transparent; cursor: pointer;
          transition: background .15s;
        }
        .land-cta:hover { background: var(--gold-deep); }
        .land-cta2 {
          background: #fff; color: var(--ink); font-weight: 700;
          border-radius: 999px; padding: 9px 18px; font-size: 14px;
          border: 1px solid var(--line); display: inline-block; cursor: pointer;
          transition: border-color .15s;
        }
        .land-cta2:hover { border-color: var(--gold); color: var(--gold-deep); }
        .land-cta-lg { padding: 13px 26px; font-size: 15px; }

        /* Hero */
        .land-hero {
          display: grid; grid-template-columns: 1fr;
          gap: 40px; align-items: center;
          padding: clamp(48px, 8vw, 88px) clamp(16px, 4vw, 40px) clamp(32px, 6vw, 64px);
          max-width: 1180px; margin: 0 auto;
        }
        .land-eyebrow {
          font-size: 13px; font-weight: 800; letter-spacing: 2px;
          text-transform: uppercase; color: var(--gold);
          margin: 0 0 12px;
        }
        .land-frame {
          font-size: 12px; font-weight: 600; letter-spacing: .4px;
          color: var(--emerald); margin: 0 0 6px;
        }
        .land-h1 {
          font-size: clamp(34px, 7vw, 62px); line-height: 1.04;
          font-weight: 800; letter-spacing: -1.5px; margin: 0 0 20px;
        }
        .land-sub { font-size: clamp(16px, 2vw, 19px); line-height: 1.55; color: var(--sub); max-width: 46ch; margin: 0 0 28px; }
        .land-ctarow { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 22px; }
        .land-trust { font-size: 13px; color: var(--sub); font-weight: 500; }
        .land-hero-art img { width: 100%; max-width: 100%; height: auto; border-radius: 24px; display: block; box-shadow: 0 20px 50px rgba(22,24,29,.12); }

        /* Stats */
        .land-stats {
          display: grid; grid-template-columns: repeat(2, 1fr);
          gap: 1px; background: var(--line);
          border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
        }
        .land-stat { background: #fff; padding: 24px 20px; text-align: center; }
        .land-stat-v { font-size: clamp(24px, 4vw, 32px); font-weight: 800; color: var(--ink); }
        .land-stat-l { font-size: 13px; color: var(--sub); margin-top: 4px; }

        /* Sections + cards */
        .land-section { max-width: 1180px; margin: 0 auto; padding: clamp(40px, 6vw, 72px) clamp(16px, 4vw, 40px); }
        .land-h2 { font-size: clamp(26px, 4vw, 40px); font-weight: 800; letter-spacing: -1px; margin: 0 0 8px; }
        .land-lead { font-size: 16px; color: var(--sub); margin: 0 0 32px; }
        .land-cards {
          display: grid; grid-template-columns: 1fr; gap: 16px;
        }
        .land-card {
          background: var(--bg-soft); border: 1px solid var(--line);
          border-radius: 20px; padding: 24px;
        }
        .land-card-n { font-size: 13px; font-weight: 800; color: var(--gold); letter-spacing: 1px; margin-bottom: 10px; }
        .land-card-t { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
        .land-card-d { font-size: 14px; line-height: 1.55; color: var(--sub); }
        .land-card-track { display: block; transition: border-color .15s, transform .15s; }
        .land-card-track:hover { border-color: var(--gold); transform: translateY(-2px); }
        .land-card-track .land-card-d { margin-bottom: 14px; }
        .land-badge { align-self: flex-start; font-size: 12px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 5px 11px; border-radius: 999px; }
        .land-badge-live { color: #0a6a48; background: rgba(14,138,95,.12); }
        .land-badge-soon { color: var(--gold-deep); background: rgba(182,137,47,.14); }
        .land-more { margin-top: 22px; text-align: center; }

        /* Snapshot */
        .land-snap {
          background: linear-gradient(160deg, #23262f 0%, #12141b 100%);
          color: #efe8d8; padding: clamp(32px, 6vw, 64px) clamp(16px, 4vw, 40px);
          text-align: center;
        }
        .snap-stage { display: flex; justify-content: center; align-items: flex-end; gap: clamp(24px, 8vw, 96px); }
        .snap-fighter { display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .snap-fighter svg { display: block; }
        .snap-hp { width: 110px; height: 8px; border-radius: 99px; background: rgba(255,255,255,.14); overflow: hidden; border: 1px solid rgba(0,0,0,.5); }
        .snap-hp i { display: block; height: 100%; }
        .snap-hp.hp-gold i { background: #7fdc8f; }
        .snap-hp.hp-red i { background: #ff7d74; }
        .snap-name { font-size: 12.5px; font-weight: 700; color: #cbb478; }
        .snap-caption { margin-top: 28px; font-size: clamp(15px, 2vw, 18px); font-weight: 600; }

        /* CTA penutup */
        .land-close { text-align: center; padding: clamp(48px, 7vw, 88px) clamp(16px, 4vw, 40px); }
        .land-close-h { font-size: clamp(28px, 5vw, 46px); font-weight: 800; letter-spacing: -1.2px; margin: 0 0 12px; }
        .land-close-p { font-size: 16px; color: var(--sub); margin: 0 0 28px; }

        /* Footer */
        .land-footer { border-top: 1px solid var(--line); padding: 28px 20px 44px; text-align: center; }
        .land-disc { font-size: 12.5px; color: var(--sub); line-height: 1.6; }

        /* ── Responsif ────────────────────────── */
        @media (min-width: 640px) {
          .land-cards { grid-template-columns: repeat(2, 1fr); }
          .land-stats { grid-template-columns: repeat(4, 1fr); }
        }
        @media (min-width: 1024px) {
          .land-hero { grid-template-columns: 1.05fr .95fr; }
          .land-cards { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 639px) {
          .land-links { display: none; }
        }
      `}</style>
    </main>
  );
}

function Stat({ v, l }: { v: string; l: string }) {
  return (
    <div className="land-stat">
      <div className="land-stat-v">{v}</div>
      <div className="land-stat-l">{l}</div>
    </div>
  );
}

function Card({ n, t, d }: { n?: string; t: string; d: string }) {
  return (
    <div className="land-card">
      {n ? <div className="land-card-n">{n}</div> : null}
      <div className="land-card-t">{t}</div>
      <div className="land-card-d">{d}</div>
    </div>
  );
}

function HpBar({ pct, red }: { pct: number; red: boolean }) {
  return (
    <div className="snap-hp">
      <i className={red ? "hp-red" : "hp-gold"} style={{ width: `${pct}%` }} />
    </div>
  );
}
