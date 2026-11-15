"use client";

import Link from "next/link";
import { PRODUCT_NAME } from "../lib/brand";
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
          <Link href="/dunia">Dunia</Link>
          <Link href="/formasi">Formasi</Link>
          <Link href="/premium">Premium</Link>
        </nav>
        <div className="land-navcta">
          <Link href="/masuk" className="land-login">Masuk</Link>
          <Link href="/dunia" className="land-cta">Mulai</Link>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────── */}
      <section className="land-hero">
        <div className="land-hero-text">
          <div className="land-frame">The Journey of Vidya — Platform Belajar Sambil Berpetualang</div>
          <h1 className="land-h1">Semua Ilmu, Satu Petualangan.</h1>
          <p className="land-sub">
            Satu akun dan satu karakter untuk banyak dunia belajar berbentuk game JRPG.
          </p>
          <div className="land-ctarow">
            <Link href="/dunia" className="land-cta land-cta-lg">Pilih Duniamu</Link>
            <Link href="/formasi" className="land-cta2 land-cta-lg">Cek Formasi CPNS</Link>
          </div>
          <div className="land-trust">Data formasi resmi 2024 • Bukan situs BKN/SSCASN</div>
        </div>
        <div className="land-hero-art">
          <img src="/art/battle-tiu-golem.jpg" alt="Ilustrasi pertempuran JRPG Golem Deret" />
        </div>
      </section>

      {/* ── Pilih Duniamu (platform) ─────────────── */}
      <section className="land-section" id="pilih-dunia">
        <h2 className="land-h2">Pilih Duniamu</h2>
        <p className="land-lead">Satu akun, satu karakter, banyak dunia belajar.</p>
        <div className="land-cards">
          {TRACK_META.map((t) =>
            isLive(t) ? (
              <article key={t.slug} className="land-card land-card-track">
                <div className="land-card-top">
                  <span className="land-badge land-badge-live">Live</span>
                </div>
                <div className="land-card-t">{t.nama}</div>
                <div className="land-card-tag">{t.tagline}</div>
                <div className="land-card-d">{t.deskripsi}</div>
                <ul className="land-chips">
                  {t.chips.map((chip) => (
                    <li key={chip} className="land-chip">{chip}</li>
                  ))}
                </ul>
                <div className="land-card-actions">
                  <Link href={t.slug === "utbk" ? "/dunia/utbk" : t.slug === "pppk" ? "/dunia/pppk" : "/main"} className="land-cta land-cta-sm">
                    Masuki Dunia
                  </Link>
                </div>
              </article>
            ) : (
              <article key={t.slug} className="land-card land-card-track land-card-locked" aria-disabled="true">
                <div className="land-card-top">
                  <span className="land-badge land-badge-soon">Segera Hadir</span>
                </div>
                <div className="land-card-t">{t.nama}</div>
                <div className="land-card-tag">{t.tagline}</div>
                <div className="land-card-d">{t.deskripsi}</div>
              </article>
            ),
          )}
        </div>
      </section>

      {/* ── Satu Karakter, Semua Dunia ───────────── */}
      <section className="land-section" id="satu-karakter">
        <h2 className="land-h2">Satu Karakter, Semua Dunia</h2>
        <p className="land-lead">Pencapaianmu tidak terkunci dalam satu dunia.</p>
        <div className="land-cards">
          <Card t="XP & Level Global" d="Setiap jawaban benar menambah XP. Levelmu naik lintas semua dunia — pencapaianmu menyatu dalam satu karakter." />
          <Card t="Misi Harian & Streak" d="Misi harian membangun kebiasaan belajar. Jaga streak-nya dan petik hadiah konsistensi setiap hari." />
          <Card t="Satu Akun untuk Semua Dunia" d="Cukup satu akun. Progres, karakter, dan perjalananmu tersimpan rapi saat berpindah dunia." />
        </div>
      </section>

      {/* ── Unggulan CPNS (SEO & funnel) ─────────── */}
      <section className="land-section" id="unggulan-cpns">
        <h2 className="land-h2">Lolos CPNS, Rasanya Seperti Menamatkan JRPG.</h2>
        <p className="land-lead">Latihan SKD bergaya JRPG plus pemetaan formasi — dari data resmi, sepenuhnya gratis.</p>

        <div className="land-stats">
          <Stat v="8.401" l="Formasi Terpetakan" />
          <Stat v="110" l="Soal Try Out" />
          <Stat v="3" l="Menara SKD" />
          <Stat v="100%" l="Gratis untuk Mulai" />
        </div>

        <Snap />

        <div className="land-cards land-cards-gap">
          <Card n="01" t="Pilih Formasimu" d="Masukkan jurusan — matcher menampilkan formasi Exact, Rumpun, dan Terbuka dari data resmi 2024." />
          <Card n="02" t="Berlatih di Tiga Menara" d="TWK, TIU, dan TKP — masing-masing 10 soal. Kalahkan ambang untuk membuka gerbang." />
          <Card n="03" t="Taklukkan Bos Try Out 110 Soal" d="Gabungkan ketiga gerbang dalam satu pertempuran bos besar. Lulus semua = siap mendaftar." />
        </div>

        <div className="land-more">
          <Link href="/formasi" className="land-cta land-cta-lg">Cek Formasi CPNS</Link>
          <Link href="/premium" className="land-cta2 land-cta-lg">Buka Premium</Link>
        </div>
      </section>

      {/* ── Unggulan UTBK (mini) ─────────────────── */}
      <section className="land-section" id="unggulan-utbk">
        <h2 className="land-h2">UTBK-SNBT, Dunia Kampus Impian</h2>
        <p className="land-lead">7 subtes resmi, simulasi UTBK penuh 155 soal — semua dalam format JRPG.</p>
        <div className="land-cards">
          <Card t="7 Subtes Resmi" d="PU, PPU, PBM, PK, PM, LBI, dan LBIng. Drill per subtes untuk memperkuat kelemahan." />
          <Card t="Simulasi UTBK Penuh" d="Try out 155 soal mengikuti jumlah & durasi resmi per subtes, dengan skor latihan estimasi." />
        </div>
        <div className="land-more">
          <Link href="/dunia/utbk" className="land-cta land-cta-lg">Masuki Dunia UTBK</Link>
        </div>
      </section>

      {/* ── CTA penutup ─────────────────────────── */}
      <section className="land-close">
        <h2 className="land-close-h">Petualanganmu Menunggu.</h2>
        <p className="land-close-p">Semua gratis untuk memulai. Pilih duniamu sekarang.</p>
        <Link href="/dunia" className="land-cta land-cta-lg">Pilih Duniamu</Link>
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
          --emerald-deep: #0a6a48;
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
        .land-cta-sm { padding: 9px 18px; font-size: 14px; }

        /* Hero */
        .land-hero {
          display: grid; grid-template-columns: 1fr;
          gap: 40px; align-items: center;
          padding: clamp(48px, 8vw, 88px) clamp(16px, 4vw, 40px) clamp(32px, 6vw, 64px);
          max-width: 1180px; margin: 0 auto;
        }
        .land-frame {
          font-size: 12.5px; font-weight: 700; letter-spacing: .4px;
          color: var(--emerald); margin: 0 0 10px;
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
          border: 1px solid var(--line); border-radius: 20px; overflow: hidden;
          margin-bottom: 28px;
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
        .land-cards-gap { margin-top: 28px; }
        .land-card {
          background: var(--bg-soft); border: 1px solid var(--line);
          border-radius: 20px; padding: 24px;
          display: flex; flex-direction: column;
        }
        .land-card-n { font-size: 13px; font-weight: 800; color: var(--gold); letter-spacing: 1px; margin-bottom: 10px; }
        .land-card-t { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
        .land-card-d { font-size: 14px; line-height: 1.55; color: var(--sub); }
        .land-card-track { transition: border-color .15s, transform .15s; }
        .land-card-track:hover { border-color: var(--gold); transform: translateY(-2px); }
        .land-card-locked { opacity: .72; border: 1px dashed var(--line); }
        .land-card-locked:hover { transform: none; }
        .land-card-top { display: flex; justify-content: flex-end; margin-bottom: 6px; }
        .land-card-tag { font-size: 14px; font-weight: 600; color: var(--emerald-deep); margin: 0 0 8px; }
        .land-card-locked .land-card-tag { color: var(--sub); }
        .land-card-d { margin-bottom: 18px; }
        .land-chips { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; padding: 0; margin: 0 0 22px; }
        .land-chip { font-size: 13px; font-weight: 600; color: var(--ink); background: #fff; border: 1px solid var(--line); border-radius: 999px; padding: 6px 12px; }
        .land-card-actions { margin-top: auto; }
        .land-badge { align-self: flex-start; font-size: 12px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 5px 11px; border-radius: 999px; }
        .land-badge-live { color: var(--emerald-deep); background: rgba(14,138,95,.12); }
        .land-badge-soon { color: var(--gold-deep); background: rgba(182,137,47,.14); }
        .land-more { margin-top: 28px; text-align: center; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }

        /* Snapshot battle (gelap klasik) */
        .land-snap {
          background: linear-gradient(160deg, #23262f 0%, #12141b 100%);
          color: #efe8d8; padding: clamp(32px, 6vw, 56px) clamp(16px, 4vw, 40px);
          text-align: center; border-radius: 24px; margin-bottom: 28px;
        }
        .snap-stage { display: flex; justify-content: center; align-items: flex-end; gap: clamp(24px, 8vw, 96px); }
        .snap-fighter { display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .snap-fighter svg { display: block; }
        .snap-hp { width: 110px; height: 8px; border-radius: 99px; background: rgba(255,255,255,.14); overflow: hidden; border: 1px solid rgba(0,0,0,.5); }
        .snap-hp i { display: block; height: 100%; }
        .snap-hp.hp-gold i { background: #7fdc8f; }
        .snap-hp.hp-red i { background: #ff7d74; }
        .snap-name { font-size: 12.5px; font-weight: 700; color: #cbb478; }
        .snap-caption { margin-top: 24px; font-size: clamp(15px, 2vw, 18px); font-weight: 600; }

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
        /* D-RES-7: CTA ≥40px di ≤430 */
        @media (max-width: 430px) {
          .land-cta, .land-cta2, .land-cta-sm {
            min-height: 40px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }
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

function Snap() {
  return (
    <div className="land-snap">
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
