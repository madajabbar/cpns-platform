import type { Metadata } from "next";
import Link from "next/link";
import {
  getJurusanSeo,
  getJurusanBySlug,
  SITE_URL,
} from "@/lib/seo";
import LegalFooter from "@/components/LegalFooter";
import BackButton from "@/components/BackButton";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false; // hanya slug yang ada; 404 untuk lainnya

export function generateStaticParams() {
  return getJurusanSeo().map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const j = getJurusanBySlug(slug);
  if (!j) return {};
  const title = `${j.nama} — Formasi CPNS 2024`;
  const description = `Jumlah formasi CPNS 2024 untuk jurusan ${j.nama}: ${j.totalFormasi} formasi, kuota ${j.totalKuota}. Rumpun ${j.rumpun}. Data dari 4 instansi, bukan situs resmi BKN.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/formasi/jurusan/${j.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/formasi/jurusan/${j.slug}` },
    twitter: { card: "summary", title, description },
  };
}

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  red: "#e0454f",
  border: "#eef1f6",
  gold: "#b6892f",
};

export default async function JurusanPage({ params }: Props) {
  const { slug } = await params;
  const j = getJurusanBySlug(slug);
  if (!j) {
    return <div style={{ padding: 40, fontFamily: "system-ui,sans-serif" }}>Jurusan tidak ditemukan.</div>;
  }

  const related = getJurusanSeo().filter((x) => x.rumpun === j.rumpun && x.slug !== j.slug).slice(0, 12);

  return (
    <main
      style={{
        background: C.bg,
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        color: C.text,
      }}
    >
      <div style={{ maxWidth: "min(900px, 100%)", margin: "0 auto", padding: "32px 20px 64px" }}>
        <BackButton fallback="/formasi" style={{ marginBottom: 14 }} />
        {/* breadcrumb */}
        <div style={{ fontSize: 13, color: C.sub, marginBottom: 16 }}>
          <Link href="/formasi" style={{ color: C.accent, textDecoration: "none" }}>
            Formasi
          </Link>{" "}
          / {j.nama}
        </div>

        <header
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 20,
            padding: 28,
          }}
        >
          <div
            style={{
              display: "inline-block",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: C.gold,
              marginBottom: 8,
            }}
          >
            Data Formasi CPNS 2024
          </div>
          <h1 style={{ fontSize: "clamp(24px, 4vw, 34px)", fontWeight: 800, margin: "0 0 8px", lineHeight: 1.2, overflowWrap: "anywhere" }}>
            Formasi CPNS 2024 untuk Jurusan {j.nama}
          </h1>
          <p style={{ fontSize: 14, color: C.sub, margin: "0 0 16px", lineHeight: 1.6 }}>
            Rumpun {j.rumpun} · Jenjang {j.jenjang.join(", ")}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Stat label="Formasi" value={String(j.totalFormasi)} />
            <Stat label="Total kuota" value={String(j.totalKuota)} />
            <Stat label="Instansi" value={String(j.instansi.length)} />
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 12.5,
              color: C.sub,
              background: "#fff7ed",
              border: "1px solid #fed7aa",
              borderRadius: 12,
              padding: "10px 14px",
              lineHeight: 1.55,
            }}
          >
            <b style={{ color: C.red }}>Bukan situs resmi BKN.</b> Pendaftaran CPNS hanya dilakukan di{" "}
            <b>sscasn.bkn.go.id</b>. Data di halaman ini merupakan pemetaan dari pengumuman formasi 2024.
          </div>
        </header>

        <section style={{ marginTop: 24, background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 4px" }}>
            Instansi dengan formasi {j.nama}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
            {j.instansi.map((i) => (
              <Link
                key={i.nama}
                href={`/formasi/instansi/${slugify(i.nama)}`}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "12px 14px",
                  background: C.bg,
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                  textDecoration: "none",
                  color: C.text,
                  alignItems: "center",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 14 }}>{i.nama}</span>
                <span style={{ fontSize: 13, color: C.sub }}>
                  {i.total} formasi · kuota {i.kuota}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section style={{ marginTop: 24, background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 4px" }}>
            Contoh jabatan yang menyebut {j.nama}
          </h2>
          <p style={{ fontSize: 13, color: C.sub, margin: "0 0 14px" }}>
            Ditampilkan maksimal {j.rows.length} jabatan dengan kuota terbanyak.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {j.rows.map((r) => (
              <div
                key={r.id}
                style={{
                  padding: "12px 14px",
                  background: C.bg,
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 14 }}>{r.jabatan}</div>
                <div style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>
                  {r.instansi} · {r.jenis_jabatan} · Jenjang {r.jenjang || "Khusus/Spesialis"} · Kuota {r.kuota}
                </div>
              </div>
            ))}
          </div>
          <Link
            href={`/formasi?q=${encodeURIComponent(j.nama)}`}
            style={{
              display: "inline-block",
              marginTop: 16,
              padding: "11px 18px",
              background: C.accent,
              color: "#fff",
              borderRadius: 12,
              fontWeight: 700,
              fontSize: 14,
              textDecoration: "none",
            }}
          >
            Lihat semua di pencarian interaktif
          </Link>
        </section>

        {related.length > 0 && (
          <section style={{ marginTop: 24, background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 14px" }}>
              Jurusan lain di rumpun {j.rumpun}
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {related.map((x) => (
                <Link
                  key={x.slug}
                  href={`/formasi/jurusan/${x.slug}`}
                  className="fm-chip-link"
                  style={{
                    padding: "8px 14px",
                    borderRadius: 999,
                    border: `1px solid ${C.border}`,
                    background: "#fff",
                    color: C.accent,
                    fontWeight: 700,
                    fontSize: 13,
                    textDecoration: "none",
                  }}
                >
                  {x.nama}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
      <style>{`
        @media (max-width: 430px) {
          .fm-chip-link { min-height: 40px; display: inline-flex; align-items: center; }
        }
      `}</style>
      <footer style={{ padding: "0 20px 48px", textAlign: "center" }}>
        <LegalFooter />
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 12, padding: "10px 16px", minWidth: 96 }}>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 12, color: C.sub }}>{label}</div>
    </div>
  );
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
