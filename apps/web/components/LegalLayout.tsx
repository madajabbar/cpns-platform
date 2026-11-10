import type { ReactNode } from "react";
import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/brand";

// Shell konsisten untuk halaman legal (Apple HIG): artikel tengah, max-width sempit,
// tipografi sistem, breadcrumb balik ke beranda.
export default function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  const C = {
    bg: "#f5f5f7",
    ink: "#1c1c1e",
    sub: "#6b7280",
    accent: "#b6892f",
    line: "#e6e6eb",
  };

  return (
    <main style={{ background: C.bg, minHeight: "100vh", padding: "48px 20px 80px", fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", color: C.ink }}>
      <article
        style={{
          maxWidth: 720,
          margin: "0 auto",
          background: "#fff",
          borderRadius: 24,
          border: `1px solid ${C.line}`,
          padding: "36px 32px 48px",
          boxShadow: "0 8px 30px rgba(28,28,30,.06)",
        }}
      >
        <header>
          <Link href="/" style={{ fontSize: 13, fontWeight: 600, color: C.accent, textDecoration: "none" }}>
            ← {PRODUCT_NAME}
          </Link>
          <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.5px", margin: "20px 0 6px" }}>
            {title}
          </h1>
          <div style={{ fontSize: 12.5, color: C.sub, marginBottom: 24 }}>
            Terakhir diperbarui: {updated}
          </div>
        </header>
        <div style={{ fontSize: 15.5, lineHeight: 1.75, color: C.ink }}>{children}</div>
      </article>
    </main>
  );
}

// Gaya blok konten legal.
export const LegalH2 = ({ children }: { children: ReactNode }) => (
  <h2 style={{ fontSize: 19, fontWeight: 800, margin: "32px 0 8px" }}>{children}</h2>
);

export const LegalP = ({ children }: { children: ReactNode }) => (
  <p style={{ margin: "0 0 14px" }}>{children}</p>
);

export const LegalUl = ({ children }: { children: ReactNode }) => (
  <ul style={{ paddingLeft: 22, margin: "0 0 16px", display: "grid", gap: 8 }}>{children}</ul>
);

export const LegalLi = ({ children }: { children: ReactNode }) => <li>{children}</li>;
