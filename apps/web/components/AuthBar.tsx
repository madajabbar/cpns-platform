"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearSession, getSession } from "../lib/auth";

const C = {
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  border: "#eef1f6",
};

export default function AuthBar() {
  const [session, setSession] = useState(() => getSession());
  const router = useRouter();

  if (!session) {
    return (
      <div style={{ display: "flex", gap: 8 }}>
        <Link
          href="/masuk"
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: C.text,
            textDecoration: "none",
            padding: "6px 12px",
            borderRadius: 999,
            border: `1px solid ${C.border}`,
            background: "#fff",
          }}
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: "#fff",
            textDecoration: "none",
            padding: "6px 12px",
            borderRadius: 999,
            background: C.accent,
          }}
        >
          Daftar
        </Link>
      </div>
    );
  }

  const nama = session.user.nama || session.user.email.split("@")[0] || "Pejuang";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ fontSize: 12, color: C.sub }}>
        <span style={{ fontWeight: 700, color: C.text }}>{nama}</span> · tersimpan
      </span>
      <button
        onClick={() => {
          clearSession(); // data lokal TIDAK dihapus
          setSession(null);
          router.refresh();
        }}
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: C.sub,
          background: "transparent",
          border: "none",
          cursor: "pointer",
          textDecoration: "underline",
        }}
      >
        Keluar
      </button>
    </div>
  );
}
