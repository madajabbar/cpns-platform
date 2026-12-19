import type { Metadata } from "next";
import Link from "next/link";
import { towersFor } from "@/lib/towers";
import { TRACK_CONFIG } from "@/lib/trackconfig";
import { SITE_URL } from "@/lib/seo";
import { PRODUCT_NAME } from "@/lib/brand";
import BackButton from "@/components/BackButton";
import UtbkAnalytics from "@/components/UtbkAnalytics";

export const metadata: Metadata = {
  title: "Try Out UTBK-SNBT Online — Latihan Ala Game JRPG",
  description:
    "Latihan soal UTBK-SNBT 7 subtes resmi bergaya game JRPG: drill per subtes, simulasi UTBK penuh, pembahasan, dan skor latihan estimasi. Platform latihan independen — bukan situs resmi SNPMB.",
  alternates: { canonical: `${SITE_URL}/dunia/utbk` },
};

const SRCS = [
  { label: "Struktur & jumlah soal per subtes SNBT 2024/2025", url: "https://snpmb.bppp.kemdikbud.go.id/" },
  { label: "Kisi-kisi & contoh soal (sumber resmi SNPMB)", url: "https://snpmb.bppp.kemdikbud.go.id/soal-contoh" },
];

export default function UtbkWorldPage() {
  const cfg = TRACK_CONFIG.utbk;
  const towers = towersFor("utbk");

  return (
    <main className="uw">
      <header className="uw-nav">
        <BackButton fallback="/dunia" label="Hub Dunia" invert />
      </header>

      <section className="uw-hero">
        <p className="uw-eyebrow">Dunia UTBK-SNBT · {PRODUCT_NAME}</p>
        <h1 className="uw-h1">Try Out UTBK-SNBT Online — Latihan Ala Game JRPG</h1>
        <p className="uw-sub">UTBK-SNBT · Perjalanan Menuju Kampus Impian</p>
      </section>

      <section className="uw-note">
        <div className="uw-note-title">Kamu di mana?</div>
        <p>
          Platform ini adalah <b>platform latihan independen</b> — bukan situs resmi SNPMB/BP3 dan bukan
          afiliasi resmi UTBK-SNBT. Semua soal adalah <b>soal latihan orisinal</b> yang disusun dari
          kisi-kisi resmi, <b>bukan soal resmi tahun sebelumnya</b>. Skor yang ditampilkan adalah{" "}
          <b>skor latihan (estimasi)</b>, bukan skor resmi UTBK (yang memakai IRT dan sistem peringkat).
        </p>
        <p className="uw-src">
          Sumber struktur & format:{" "}
          {SRCS.map((s, i) => (
            <span key={s.url}>
              {i > 0 && " · "}
              <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
            </span>
          ))}
        </p>
      </section>

      <section className="uw-intro">
        <h2>Format Resmi</h2>
        <p>
          UTBK-SNBT terdiri dari {cfg.subtes.length} subtes. Berikut jumlah soal dan durasi resmi yang
          dipakai di simulasi penuh:
        </p>
        <div className="uw-fmt">
          {cfg.subtes.map((s) => (
            <div key={s.slug} className="uw-fmt-cell">
              <b>{s.nama}</b>
              <span>{s.count} soal · {s.minutes} menit</span>
            </div>
          ))}
        </div>
      </section>

      <section className="uw-towers">
        <h2>7 Menara — Drill per Subtes</h2>
        <p>Taklukkan tiap menara untuk memperkuat subtes tertentu sebelum menghadapi Bos Simulasi.</p>
        <div className="uw-tower-list">
          {towers.map((tw) => (
            <article key={tw.subtes} className="uw-tower">
              <div className="uw-tower-head">
                <span className="uw-tower-badge">{tw.subtes}</span>
                <h3>{tw.nama}</h3>
              </div>
              <p className="uw-tower-tag">{tw.tagline}</p>
              <ul className="uw-floors">
                {tw.floors.map((f) => (
                  <li key={f.key}>
                    <Link href={`/battle?mode=drill&subtes=${tw.subtes}&topik=${f.key}&track=utbk`}>
                      {f.nama}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/battle?mode=drill&subtes=${tw.subtes}&track=utbk`}
                className="uw-drill-all"
              >
                Drill {tw.subtes} · semua lantai
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="uw-boss">
        <div className="uw-boss-body">
          <span className="uw-boss-badge">BOS SIMULASI</span>
          <h2>Try Out UTBK #1, #2 &amp; #3</h2>
          <p>
            Simulasi penuh mengikuti jumlah soal & durasi resmi per subtes — {cfg.subtes.reduce((n, s) => n + s.count, 0)} soal.
            Skor akhir ditampilkan sebagai skor latihan (estimasi) 200–800 per subtes.
          </p>
        </div>
        <div className="uw-boss-links">
          <Link href="/battle?mode=boss&tryout=1&track=utbk" className="uw-boss-cta">
            Hadapi Bos Simulasi #1
          </Link>
          <Link href="/battle?mode=boss&tryout=2&track=utbk" className="uw-boss-cta">
            Hadapi Bos Simulasi #2
          </Link>
          <Link href="/battle?mode=boss&tryout=3&track=utbk" className="uw-boss-cta">
            Hadapi Bos Simulasi #3
          </Link>
        </div>
      </section>

      <section className="uw-remedial">
        <h2>Kamp Perbaikan</h2>
        <p>Ulangi soal yang pernah salah jawab di dunia UTBK untuk mengasah titik lemah.</p>
        <Link href="/battle?mode=remedial&track=utbk" className="uw-btn-ghost">
          Masuk Kamp Perbaikan
        </Link>
      </section>

      <section className="uw-analytics">
        <h2>Analitik Dunia UTBK</h2>
        <UtbkAnalytics track="utbk" />
      </section>

      <style>{`
        .uw { min-height: 100vh; background: radial-gradient(120% 120% at 50% 0%, #1a2140 0%, #10142a 45%, #090c1a 100%); color: #efe8d8; font-family: system-ui, sans-serif; padding: 0 20px 48px; }
        .uw-nav { padding: 18px 0; }
        .uw-home { color: #cbb478; font-size: 14px; text-decoration: none; }
        .uw-hero { text-align: center; padding: 22px 0 8px; }
        .uw-eyebrow { color: #cbb478; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; }
        .uw-h1 { font-size: clamp(22px, 4vw, 34px); font-weight: 800; color: #fff6e0; margin: 10px 0 6px; }
        .uw-sub { color: #8a7a5c; font-size: 14px; }
        .uw-note { max-width: 860px; margin: 20px auto 0; background: #161a2e; border: 1px solid #262c4a; border-radius: 14px; padding: 16px 18px; font-size: 13.5px; line-height: 1.55; }
        .uw-note-title { color: #d9b45b; font-weight: 700; margin-bottom: 4px; }
        .uw-src { margin-top: 10px; font-size: 12px; color: #8a7a5c; }
        .uw-src a { color: #cbb478; }
        .uw-intro, .uw-towers, .uw-remedial, .uw-analytics { max-width: 860px; margin: 26px auto 0; }
        .uw h2 { color: #fff6e0; font-size: 18px; font-weight: 800; margin: 0 0 6px; }
        .uw p { color: #a89c80; font-size: 13.5px; line-height: 1.55; margin: 0 0 12px; }
        .uw-fmt { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
        .uw-fmt-cell { background: #161a2e; border: 1px solid #262c4a; border-radius: 10px; padding: 10px 12px; }
        .uw-fmt-cell b { display: block; color: #d9b45b; font-size: 13px; margin-bottom: 3px; }
        .uw-fmt-cell span { font-size: 12px; color: #8a7a5c; }
        .uw-tower-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; margin-top: 12px; }
        .uw-tower { background: #161a2e; border: 1px solid #262c4a; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; }
        .uw-tower-head { display: flex; align-items: center; gap: 10px; }
        .uw-tower-badge { background: #262c4a; color: #d9b45b; border: 1px solid #3a4168; border-radius: 6px; font-size: 11px; font-weight: 800; padding: 3px 7px; letter-spacing: .5px; }
        .uw-tower h3 { color: #fff6e0; font-size: 15px; font-weight: 700; margin: 0; }
        .uw-tower-tag { color: #8a7a5c; font-size: 12.5px; margin: 6px 0 10px; }
        .uw-floors { list-style: none; padding: 0; margin: 0 0 12px; display: flex; flex-direction: column; gap: 6px; }
        .uw-floors a { color: #efe8d8; text-decoration: none; font-size: 13px; display: block; background: #10142a; border: 1px solid #262c4a; border-radius: 8px; padding: 7px 10px; }
        .uw-floors a:hover { border-color: #d9b45b; }
        .uw-drill-all { color: #cbb478; font-size: 13px; font-weight: 700; text-decoration: none; margin-top: auto; }
        .uw-boss { max-width: 860px; margin: 28px auto 0; background: linear-gradient(160deg, rgba(30,38,70,.9), rgba(12,16,34,.95)); border: 1.5px solid #d9b45b; border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
        .uw-boss-badge { color: #d9b45b; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; }
        .uw-boss h2 { font-size: 20px; }
        .uw-boss-links { display: flex; flex-wrap: wrap; gap: 10px; }
        .uw-boss-cta { background: #d9b45b; color: #14182b; font-weight: 800; font-size: 14px; border-radius: 10px; padding: 11px 16px; text-decoration: none; }
        .uw-btn-ghost { border: 1.5px solid #cbb478; color: #cbb478; border-radius: 10px; padding: 10px 16px; font-weight: 700; font-size: 13px; text-decoration: none; display: inline-block; }
      `}</style>
    </main>
  );
}
