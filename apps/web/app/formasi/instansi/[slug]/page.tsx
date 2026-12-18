import type { Metadata } from "next";
import Link from "next/link";
import {
  getInstansiSeo,
  getInstansiBySlug,
  getJurusanSeo,
  SITE_URL,
} from "@/lib/seo";
import LegalFooter from "@/components/LegalFooter";
import BackButton from "@/components/BackButton";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getInstansiSeo().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const i = getInstansiBySlug(slug);
  if (!i) return {};
  const title = `Formasi CPNS 2026 ${i.nama}`;
  const description = `Rekap formasi CPNS 2026 ${i.nama}: ${i.totalFormasi} formasi, kuota ${i.totalKuota}. Bukan situs resmi BKN.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/formasi/instansi/${i.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/formasi/instansi/${i.slug}` },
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

export default async function InstansiPage({ params }: Props) {
  const { slug } = await params;
  const i = getInstansiBySlug(slug);
  if (!i) {
    return <div style={{ padding: 40, fontFamily: "system-ui,sans-serif" }}>Instansi tidak ditemukan.</div>;
  }

  const jurusan = getJurusanSeo()
    .filter((j) => j.instansi.some((x) => x.nama === i.nama))
    .sort((a, b) => {
      const A = a.instansi.find((x) => x.nama === i.nama)!;
      const B = b.instansi.find((x) => x.nama === i.nama)!;
      return B.total - A.total;
    })
    .slice(0, 12);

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
        <div style={{ fontSize: 13, color: C.sub, marginBottom: 16 }}>
          <Link href="/formasi" style={{ color: C.accent, textDecoration: "none" }}>
            Formasi
          </Link>{" "}
          / {i.nama}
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
            Data Formasi CPNS 2026
          </div>
          <h1 style={{ fontSize: "clamp(24px, 4vw, 34px)", fontWeight: 800, margin: "0 0 8px", lineHeight: 1.2, overflowWrap: "anywhere" }}>
            Formasi CPNS 2026 {i.nama}
          </h1>
          <p style={{ fontSize: 14, color: C.sub, margin: "0 0 16px", lineHeight: 1.6 }}>
            Rekap formasi {i.nama} dari data pengumuman 2026.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Stat label="Formasi" value={String(i.totalFormasi)} />
            <Stat label="Total kuota" value={String(i.totalKuota)} />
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
            <b>sscasn.bkn.go.id</b>. Data halaman ini dari pengumuman formasi 2026.
          </div>
        </header>

        <section style={{ marginTop: 24, background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 14px" }}>
            Contoh jabatan {i.nama}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {i.jabatan.map((j, n) => (
              <div
                key={`${j.jabatan}-${n}`}
                style={{
                  padding: "12px 14px",
                  background: C.bg,
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 14 }}>{j.jabatan}</div>
                <div style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>
                  {j.jenis} · Kuota {j.kuota}
                </div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12.5, color: C.sub, marginTop: 12 }}>
            Menampilkan {i.jabatan.length} dari {i.totalFormasi} formasi. Gunakan{" "}
            <Link href="/formasi" style={{ color: C.accent, fontWeight: 600, textDecoration: "none" }}>
              pencarian interaktif
            </Link>{" "}
            untuk hasil lengkap.
          </div>
        </section>

        {jurusan.length > 0 && (
          <section style={{ marginTop: 24, background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 14px" }}>
              Jurusan yang paling banyak dilamar di {i.nama}
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {jurusan.map((x) => {
                const hit = x.instansi.find((y) => y.nama === i.nama)!;
                return (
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
                    {x.nama} · {hit.total}
                  </Link>
                );
              })}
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
