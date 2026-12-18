"use client";
import Link from "next/link";

const C = {
  bg: "#0a0e1e",
  text: "#fff6e0",
  sub: "#9aa3b2",
  gold: "#d9b45b",
  border: "rgba(217,180,91,.3)",
};

export default function PremiumPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: C.bg,
        color: C.text,
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: 560, width: "100%", textAlign: "center" }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 3,
            color: C.gold,
            textTransform: "uppercase",
            marginBottom: 14,
          }}
        >
          The Journey of Vidya
        </div>
        <h1 style={{ fontSize: 34, lineHeight: 1.15, margin: "0 0 14px", fontWeight: 900 }}>
          Semua Gratis.
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: C.sub, margin: "0 0 10px" }}>
          Seluruh level, try out, pembahasan, dan fitur terbuka untuk semua akun.
          Tidak ada kuota sesi harian, tidak ada mode tambahan yang terkunci, dan
          tidak ada langganan.
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: "#cbb478", margin: "0 0 30px" }}>
          Cukup masuk dengan akunmu. Progres tersimpan otomatis.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            href="/main"
            style={{
              display: "inline-block",
              padding: "14px 26px",
              borderRadius: 14,
              background: C.gold,
              color: "#231a08",
              fontWeight: 800,
              fontSize: 15,
              textDecoration: "none",
            }}
          >
            Mulai Main
          </Link>
          <Link
            href="/masuk"
            style={{
              display: "inline-block",
              padding: "14px 26px",
              borderRadius: 14,
              border: `1px solid ${C.border}`,
              color: C.text,
              fontWeight: 700,
              fontSize: 15,
              textDecoration: "none",
            }}
          >
            Masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
