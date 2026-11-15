import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/brand";
import BackButton from "@/components/BackButton";
import { SITE_URL } from "@/lib/seo";
import { TRACK_META, isLive } from "@/lib/tracks";

export const metadata: Metadata = {
  title: "Pilih Duniamu — Hub Dunia",
  description:
    "Satu akun, satu karakter, banyak dunia belajar. Jelajahi dunia CPNS, UTBK-SNBT, dan PPPK yang sudah hadir, serta Bahasa Inggris yang segera hadir.",
  alternates: { canonical: `${SITE_URL}/dunia` },
  openGraph: {
    title: "Pilih Duniamu",
    description: "Satu akun, satu karakter, banyak dunia belajar.",
    url: `${SITE_URL}/dunia`,
    type: "website",
    images: [
      {
        url: "/art/battle-tiu-golem.jpg",
        width: 1200,
        height: 630,
        alt: "Hub Dunia — pilih dunia belajarmu",
      },
    ],
  },
  robots: { index: true, follow: true },
};

const C = {
  ink: "#16181d",
  sub: "#6e6e73",
  bg: "#ffffff",
  bgSoft: "#f5f5f7",
  line: "#e6e6eb",
  gold: "#b6892f",
  goldDeep: "#8f6a1f",
  emerald: "#0e8a5f",
  emeraldDeep: "#0a6a48",
};

const GLOBAL_PILLARS = [
  {
    t: "XP & Level Global",
    d: "Setiap jawaban benar menambah XP. Levelmu naik lintas semua dunia — pencapaianmu menyatu dalam satu karakter.",
  },
  {
    t: "Misi Harian & Streak",
    d: "Misi harian membangun kebiasaan belajar. Jaga streak-nya dan petik hadiah konsistensi setiap hari.",
  },
  {
    t: "Satu Akun untuk Semua Dunia",
    d: "Cukup satu akun. Progres, karakter, dan perjalananmu tersimpan rapi saat berpindah dunia.",
  },
];

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" opacity="0.85" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="12" cy="15" r="1.6" fill="#fff" />
    </svg>
  );
}

export default function DuniaPage() {
  return (
    <main className="hub">
      <header className="hub-nav">
        <Link href="/" className="hub-brand">
          <img src="/art/vidya-icon.png" alt="" className="hub-brand-icon" />
          {PRODUCT_NAME}
        </Link>
        <BackButton fallback="/" label="Kembali ke Beranda" style={{ marginLeft: "auto" }} />
      </header>

      <section className="hub-hero">
        <p className="hub-eyebrow">Hub Dunia · Platform</p>
        <h1 className="hub-h1">Pilih Duniamu</h1>
        <p className="hub-sub">Satu akun, satu karakter, banyak dunia belajar.</p>
      </section>

      <section className="hub-grid">
        {TRACK_META.map((t) =>
          isLive(t) ? (
            <article key={t.slug} className="hub-card hub-card-live">
              <div className="hub-card-top">
                <span className="hub-status hub-status-live">Live</span>
              </div>
              <h2 className="hub-card-t">{t.nama}</h2>
              <p className="hub-card-tag">{t.tagline}</p>
              <p className="hub-card-d">{t.deskripsi}</p>
              {t.chips.length > 0 && (
                <ul className="hub-chips">
                  {t.chips.map((chip) => (
                    <li key={chip} className="hub-chip">{chip}</li>
                  ))}
                </ul>
              )}
              <div className="hub-actions">
                <Link href={t.slug === "utbk" ? "/dunia/utbk" : t.slug === "pppk" ? "/dunia/pppk" : "/main"} className="hub-cta">Masuki Dunia</Link>
                {t.slug === "cpns" && (
                  <Link href="/formasi" className="hub-link2">Cek Formasi</Link>
                )}
              </div>
            </article>
          ) : (
            <article key={t.slug} className="hub-card hub-card-locked" aria-disabled="true">
              <div className="hub-card-top">
                <span className="hub-status hub-status-soon">Segera Hadir</span>
              </div>
              <div className="hub-lock"><LockIcon /></div>
              <h2 className="hub-card-t">{t.nama}</h2>
              <p className="hub-card-tag">{t.tagline}</p>
              <p className="hub-card-d">{t.deskripsi}</p>
            </article>
          ),
        )}
      </section>

      <section className="hub-pillars">
        <h2 className="hub-h2">Satu Karakter, Semua Dunia</h2>
        <p className="hub-lead">Pencapaianmu tidak terkunci dalam satu dunia.</p>
        <div className="hub-pillar-grid">
          {GLOBAL_PILLARS.map((p) => (
            <div key={p.t} className="hub-pillar">
              <div className="hub-pillar-t">{p.t}</div>
              <div className="hub-pillar-d">{p.d}</div>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        .hub {
          --ink: #16181d; --sub: #6e6e73;
          --gold: #b6892f; --emerald: #0e8a5f;
          --bg-soft: #f5f5f7; --line: #e6e6eb;
          min-height: 100vh; background: #fff; color: var(--ink);
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          overflow-x: hidden;
        }
        .hub a { text-decoration: none; }
        .hub-nav {
          display: flex; align-items: center; gap: 24px;
          padding: 14px clamp(16px, 4vw, 40px);
          background: rgba(255,255,255,.86); backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--line);
          position: sticky; top: 0; z-index: 40;
        }
        .hub-brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 19px; color: var(--ink); }
        .hub-brand-icon { width: 26px; height: 26px; border-radius: 7px; display: block; }
        .hub-home { margin-left: auto; font-size: 14px; font-weight: 600; color: var(--sub); }
        .hub-home:hover { color: var(--ink); }

        .hub-hero { text-align: center; padding: clamp(48px, 8vw, 88px) clamp(16px, 4vw, 40px) 24px; max-width: 720px; margin: 0 auto; }
        .hub-eyebrow { font-size: 13px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: var(--gold); margin: 0 0 14px; }
        .hub-h1 { font-size: clamp(32px, 6vw, 54px); font-weight: 800; letter-spacing: -1.5px; line-height: 1.05; margin: 0 0 14px; }
        .hub-sub { font-size: clamp(16px, 2vw, 19px); color: var(--sub); margin: 0; }

        .hub-grid { max-width: 1140px; margin: 0 auto; padding: 24px clamp(16px, 4vw, 40px) 8px; display: grid; grid-template-columns: 1fr; gap: 20px; }
        .hub-card { background: var(--bg-soft); border: 1px solid var(--line); border-radius: 22px; padding: 28px; display: flex; flex-direction: column; }
        .hub-card-live { border-top: 3px solid var(--emerald); }
        .hub-card-locked { opacity: .72; border: 1px dashed var(--line); }
        .hub-card-top { display: flex; justify-content: flex-end; margin-bottom: 6px; }
        .hub-status { font-size: 12px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 5px 10px; border-radius: 999px; }
        .hub-status-live { color: var(--emerald-deep); background: rgba(14,138,95,.12); }
        .hub-status-soon { color: var(--gold-deep); background: rgba(182,137,47,.14); }
        .hub-card-lg { font-size: 22px; font-weight: 800; margin: 6px 0 4px; }
        .hub-card-tag { font-size: 14px; font-weight: 600; color: var(--emerald-deep); margin: 0 0 8px; }
        .hub-card-locked .hub-card-tag { color: var(--sub); }
        .hub-card-d { font-size: 14.5px; line-height: 1.55; color: var(--sub); margin: 0 0 18px; }
        .hub-chips { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; padding: 0; margin: 0 0 22px; }
        .hub-chip { font-size: 13px; font-weight: 600; color: var(--ink); background: #fff; border: 1px solid var(--line); border-radius: 999px; padding: 6px 12px; }
        .hub-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: auto; }
        .hub-cta { background: var(--emerald); color: #fff; font-weight: 700; border-radius: 999px; padding: 11px 22px; font-size: 15px; display: inline-block; transition: background .15s; }
        .hub-cta:hover { background: var(--emerald-deep); }
        .hub-link2 { color: var(--ink); font-weight: 600; font-size: 14px; border-bottom: 2px solid var(--gold); padding-bottom: 2px; }
        .hub-link2:hover { color: var(--gold-deep); }
        .hub-lock { display: flex; justify-content: center; color: var(--sub); margin: 8px 0 4px; }

        .hub-pillars { max-width: 1140px; margin: 48px auto 0; padding: 40px clamp(16px, 4vw, 40px) 64px; border-top: 1px solid var(--line); }
        .hub-pillars { text-align: center; }
        .hub-h2 { font-size: clamp(24px, 4vw, 34px); font-weight: 800; letter-spacing: -1px; margin: 0 0 8px; }
        .hub-lead { font-size: 16px; color: var(--sub); margin: 0 0 32px; }
        .hub-pillar-grid { display: grid; grid-template-columns: 1fr; gap: 16px; text-align: left; }
        .hub-pillar { background: var(--bg-soft); border: 1px solid var(--line); border-radius: 18px; padding: 22px; }
        .hub-pillar-t { font-size: 16px; font-weight: 700; margin-bottom: 6px; }
        .hub-pillar-t::before { content: "◆ "; color: var(--gold); }
        .hub-pillar-d { font-size: 14px; line-height: 1.55; color: var(--sub); }

        @media (min-width: 640px) {
          .hub-pillar-grid { grid-template-columns: repeat(3, 1fr); }
          .hub-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </main>
  );
}
