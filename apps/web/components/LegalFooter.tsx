import Link from "next/link";
import FeedbackButton from "./FeedbackButton";

// Tautan legal bersama — dipakai di footer landing & footer halaman formasi SEO.
export default function LegalFooter() {
  const C = {
    sub: "#6b7280",
    hover: "#1c2333",
  };
  return (
    <nav
      aria-label="Tautan legal"
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "14px 24px",
        fontSize: 13,
      }}
    >
      <Link href="/kebijakan-privasi" style={{ color: C.sub, textDecoration: "none", fontWeight: 600 }}>
        Kebijakan Privasi
      </Link>
      <Link href="/ketentuan-layanan" style={{ color: C.sub, textDecoration: "none", fontWeight: 600 }}>
        Ketentuan Layanan
      </Link>
      <FeedbackButton variant="footer" />
      <Link href="/tentang" style={{ color: C.sub, textDecoration: "none", fontWeight: 600 }}>
        Tentang
      </Link>
      <style>{`
        nav[aria-label="Tautan legal"] a:hover { color: ${C.hover} !important; }
      `}</style>
    </nav>
  );
}
