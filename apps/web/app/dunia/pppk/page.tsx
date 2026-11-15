import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import { PRODUCT_NAME } from "@/lib/brand";
import BackButton from "@/components/BackButton";
import {
  PPPK_SUBTES,
  PPPK_MANJERIAL_ASPEK,
  PPPK_SOSIOKULTURAL_ASPEK,
  PPPK_WAWANCARA_ASPEK,
  PPPK_SPEC,
  PPPK_SKOR_MAKS_TOTAL,
  type PPPKSubtes,
} from "@/lib/types";

export const metadata: Metadata = {
  title: "Latihan Seleksi Kompetensi PPPK — Format CAT Resmi",
  description:
    "Latihan seleksi kompetensi PPPK bergaya JRPG mengikuti format CAT resmi KepmenPANRB 347/2024: kompetensi teknis, manajerial, sosiokultural, dan wawancara — 145 soal, 130 menit, skor kumulatif maksimal 670. Platform latihan independen — bukan situs resmi BKN.",
  alternates: { canonical: `${SITE_URL}/dunia/pppk` },
};

const SRCS = [
  {
    label: "KepmenPANRB No. 347/2024 — Mekanisme Seleksi PPPK T.A. 2024 (JDIH KemenPANRB)",
    url: "https://jdih.menpan.go.id/dokumen-hukum/keputusan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-nomor-347-tahun-2024-tentang-1934",
  },
  {
    label: "Seleksi Kompetensi CAT diselenggarakan BKN",
    url: "https://sscasn.bkn.go.id/",
  },
];

const MANARA: {
  subtes: PPPKSubtes;
  nama: string;
  tagline: string;
  aspek: readonly string[];
}[] = [
  {
    subtes: "TEKNIS",
    nama: "Menara Keahlian Jabatan",
    tagline: "Pengetahuan, keterampilan, dan sikap spesifik bidang teknis jabatan.",
    aspek: ["Klaster Pendidikan", "Klaster Kesehatan", "Klaster Teknis", "Klaster Pelaksana"],
  },
  {
    subtes: "MANJERIAL",
    nama: "Menara Pengelola Perubahan",
    tagline: "Komitmen, kemampuan, dan perilaku individu dalam berorganisasi.",
    aspek: PPPK_MANJERIAL_ASPEK,
  },
  {
    subtes: "SOSIOKULTURAL",
    nama: "Menara Perekat Bangsa",
    tagline: "Interaksi dengan masyarakat majemuk; perekat persatuan bangsa.",
    aspek: PPPK_SOSIOKULTURAL_ASPEK,
  },
  {
    subtes: "WAWANCARA",
    nama: "Menara Integritas & Moralitas",
    tagline: "Wawancara berbasis komputer — informasi non-kognitif.",
    aspek: PPPK_WAWANCARA_ASPEK,
  },
];

export default function PppkWorldPage() {
  const totalSoal = PPPK_SUBTES.reduce((n, s) => n + PPPK_SPEC[s].jumlah, 0);
  const totalMenit = 120 + 10;

  return (
    <main className="pw">
      <header className="pw-nav">
        <BackButton fallback="/dunia" label="Hub Dunia" invert />
      </header>

      <section className="pw-hero">
        <p className="pw-eyebrow">Dunia PPPK · {PRODUCT_NAME}</p>
        <h1 className="pw-h1">Latihan Seleksi Kompetensi PPPK</h1>
        <p className="pw-sub">Seleksi Kompetensi PPPK — Perjalanan Menuju Perjanjian Kerja</p>
      </section>

      <section className="pw-note">
        <div className="pw-note-title">Kamu di mana?</div>
        <p>
          Platform ini adalah <b>platform latihan independen</b> — bukan situs resmi BKN/KemenPANRB dan bukan
          afiliasi resmi seleksi PPPK. Semua soal adalah <b>soal latihan orisinal</b> yang disusun dari kisi-kisi
          resmi, <b>bukan soal resmi tahun sebelumnya</b>. Skor yang ditampilkan adalah{" "}
          <b>skor latihan (estimasi)</b>, bukan skor resmi CAT BKN.
        </p>
        <p className="pw-src">
          Sumber format & ketentuan:{" "}
          {SRCS.map((s, i) => (
            <span key={s.url}>
              {i > 0 && " · "}
              <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
            </span>
          ))}
        </p>
      </section>

      <section className="pw-intro">
        <h2>Format Resmi — KepmenPANRB 347/2024</h2>
        <p>
          Seleksi kompetensi dijalankan dengan sistem <b>Computer Assisted Test (CAT)</b> oleh BKN:
          total {totalSoal} butir dalam {totalMenit} menit, nilai kumulatif maksimal {PPPK_SKOR_MAKS_TOTAL}.
          Kelulusan seleksi PPPK 2024 ditentukan <b>peringkat terbaik</b> — tanpa nilai ambang batas.
        </p>
        <div className="pw-fmt">
          {PPPK_SUBTES.map((s) => {
            const spec = PPPK_SPEC[s];
            const menit = s === "WAWANCARA" ? 10 : 120;
            const maks = spec.jumlah * spec.bobot[1];
            return (
              <div key={s} className="pw-fmt-cell">
                <b>{spec.nama}</b>
                <span>
                  {spec.jumlah} soal · bobot {spec.bobot[0] === spec.bobot[1] ? spec.bobot[0] : `${spec.bobot[0]}–${spec.bobot[1]}`} · {menit === 120 ? "120 menit (gabungan)" : "10 menit (terpisah)"}
                  {" · maks "}
                  {s === "TEKNIS" ? 450 : maks}
                </span>
              </div>
            );
          })}
        </div>
        <p className="pw-fine">
          Kompetensi teknis + manajerial + sosiokultural dikerjakan dalam satu sesi 120 menit; wawancara
          berbasis komputer sesi terpisah 10 menit. Pelamar penyandang disabilitas sensorik netra: 150 + 15 menit.
        </p>
      </section>

      <section className="pw-towers">
        <h2>4 Menara — Satu per Kompetensi</h2>
        <p>Taklukkan tiap menara untuk memperkuat blok nilai tertentu sebelum menghadapi Bos CAT.</p>
        <div className="pw-tower-list">
          {MANARA.map((tw) => (
            <article key={tw.subtes} className="pw-tower">
              <div className="pw-tower-head">
                <span className="pw-tower-badge">{tw.subtes}</span>
                <h3>{tw.nama}</h3>
              </div>
              <p className="pw-tower-tag">{tw.tagline}</p>
              <ul className="pw-floors">
                {tw.aspek.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              <p className="pw-soon">Bank soal lantai ini segera dibuka.</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pw-boss">
        <div className="pw-boss-body">
          <span className="pw-boss-badge">BOS CAT</span>
          <h2>Simulasi Penuh PPPK</h2>
          <p>
            {totalSoal} soal · {totalMenit} menit (kompetensi 120 + wawancara 10) · skor kumulatif maksimal{" "}
            {PPPK_SKOR_MAKS_TOTAL} — mengikuti persis jumlah soal, bobot, dan durasi KepmenPANRB 347/2024.
          </p>
        </div>
        <span className="pw-boss-locked">Terkunci — dibuka saat bank soal lengkap</span>
      </section>

      <style>{`
        .pw { min-height: 100vh; background: radial-gradient(120% 120% at 50% 0%, #1c2436 0%, #10141f 45%, #0a0d14 100%); color: #efe8d8; font-family: system-ui, sans-serif; padding: 0 20px 48px; }
        .pw-nav { padding: 18px 0; }
        .pw-hero { text-align: center; padding: 22px 0 8px; }
        .pw-eyebrow { color: #d9b45b; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; }
        .pw-h1 { font-size: clamp(22px, 4vw, 34px); font-weight: 800; color: #fff6e0; margin: 10px 0 6px; }
        .pw-sub { color: #8a7a5c; font-size: 14px; }
        .pw-note { max-width: 860px; margin: 20px auto 0; background: #161a2e; border: 1px solid #262c4a; border-radius: 14px; padding: 16px 18px; font-size: 13.5px; line-height: 1.55; }
        .pw-note-title { color: #d9b45b; font-weight: 700; margin-bottom: 4px; }
        .pw-src { margin-top: 10px; font-size: 12px; color: #8a7a5c; }
        .pw-src a { color: #cbb478; }
        .pw-intro, .pw-towers { max-width: 860px; margin: 26px auto 0; }
        .pw h2 { color: #fff6e0; font-size: 18px; font-weight: 800; margin: 0 0 6px; }
        .pw p { color: #a89c80; font-size: 13.5px; line-height: 1.55; margin: 0 0 12px; }
        .pw-fmt { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 8px; }
        .pw-fmt-cell { background: #161a2e; border: 1px solid #262c4a; border-radius: 10px; padding: 10px 12px; }
        .pw-fmt-cell b { display: block; color: #d9b45b; font-size: 13px; margin-bottom: 3px; }
        .pw-fmt-cell span { font-size: 12px; color: #8a7a5c; }
        .pw-fine { font-size: 12px; color: #8a7a5c; }
        .pw-tower-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; margin-top: 12px; }
        .pw-tower { background: #161a2e; border: 1px solid #262c4a; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; }
        .pw-tower-head { display: flex; align-items: center; gap: 10px; }
        .pw-tower-badge { background: #262c4a; color: #d9b45b; border: 1px solid #3a4168; border-radius: 6px; font-size: 11px; font-weight: 800; padding: 3px 7px; letter-spacing: .5px; }
        .pw-tower h3 { color: #fff6e0; font-size: 15px; font-weight: 700; margin: 0; }
        .pw-tower-tag { color: #8a7a5c; font-size: 12.5px; margin: 6px 0 10px; }
        .pw-floors { list-style: none; padding: 0; margin: 0 0 12px; display: flex; flex-direction: column; gap: 6px; }
        .pw-floors li { color: #efe8d8; font-size: 13px; background: #10142a; border: 1px solid #262c4a; border-radius: 8px; padding: 7px 10px; }
        .pw-soon { color: #cbb478; font-size: 12px; font-weight: 700; margin-top: auto; }
        .pw-boss { max-width: 860px; margin: 28px auto 0; background: linear-gradient(160deg, rgba(30,38,70,.9), rgba(12,16,34,.95)); border: 1.5px solid #d9b45b; border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
        .pw-boss-badge { color: #d9b45b; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; }
        .pw-boss h2 { font-size: 20px; }
        .pw-boss-locked { border: 1.5px dashed #8a7a5c; color: #8a7a5c; border-radius: 10px; padding: 10px 16px; font-weight: 700; font-size: 13px; display: inline-block; }
      `}</style>
    </main>
  );
}
