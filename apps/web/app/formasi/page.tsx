import type { Metadata } from "next";
import Link from "next/link";
import FormasiSearch from "@/components/FormasiSearch";
import { getJurusanSeo, getInstansiSeo, SITE_URL } from "@/lib/seo";
import LegalFooter from "@/components/LegalFooter";

export const metadata: Metadata = {
  title: "Data Formasi CPNS 2026 & Matcher Jurusan",
  description:
    "Telusuri data formasi CPNS 2026 dari SSCASN (28.683 baris, 23 instansi) dengan matcher jurusan. Bukan situs resmi BKN, pendaftaran hanya di sscasn.bkn.go.id.",
  alternates: { canonical: `${SITE_URL}/formasi` },
  openGraph: {
    title: "Data Formasi CPNS 2026 & Matcher Jurusan",
    description:
      "Cocokkan jurusanmu dengan formasi CPNS 2026 dari data resmi SSCASN. Gratis, tanpa login.",
    url: `${SITE_URL}/formasi`,
  },
};

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  border: "#eef1f6",
};

export default function FormasiPage() {
  const jurusan = getJurusanSeo();
  const instansi = getInstansiSeo();

  return (
    <>
      <FormasiSearch />
      <div
        style={{
          maxWidth: "min(1080px, 100%)",
          margin: "0 auto",
          padding: "0 20px 64px",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          color: C.text,
        }}
      >
        <section
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 20,
            padding: 24,
            marginTop: 20,
          }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 800, margin: "0 0 4px" }}>
            Jelajahi halaman statis formasi
          </h2>
          <p style={{ fontSize: 13, color: C.sub, margin: "0 0 18px" }}>
            Halaman kaya konten untuk SEO, dihasilkan dari data 2026 (SSCASN) yang
            sama dengan matcher di atas.
          </p>

          <h3 style={{ fontSize: 13, fontWeight: 700, color: C.sub, margin: "0 0 10px" }}>
            Per instansi
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
            {instansi.map((i) => (
              <Link
                key={i.slug}
                href={`/formasi/instansi/${i.slug}`}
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
                {i.nama} · {i.totalFormasi} formasi
              </Link>
            ))}
          </div>

          <h3 style={{ fontSize: 13, fontWeight: 700, color: C.sub, margin: "0 0 10px" }}>
            Per jurusan (contoh — {jurusan.length} halaman tersedia)
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {jurusan.slice(0, 18).map((j) => (
              <Link
                key={j.slug}
                href={`/formasi/jurusan/${j.slug}`}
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
                {j.nama}
              </Link>
            ))}
          </div>
        </section>
      </div>
      <style>{`
        @media (max-width: 430px) {
          .fm-chip-link { min-height: 40px; display: inline-flex; align-items: center; }
        }
      `}</style>
      <footer style={{ padding: "0 20px 48px", textAlign: "center" }}>
        <LegalFooter />
      </footer>
    </>
  );
}
