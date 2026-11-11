"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearSession, getSession, type AuthSession } from "../lib/auth";
import { clearEntitlementCache, useEntitlement } from "../lib/entitlement";

const C = {
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  border: "#eef1f6",
};

export default function AuthBar() {
  // Baca sesi HANYA di client. Server merender status tamu (identical dgn
  // render pertama client) agar hydration bersih; sesi nyata diisi setelah
  // mounted. Menghilangkan React hydration error #418.
  const [session, setSession] = useState<AuthSession | null>(null);
  const router = useRouter();
  const ent = useEntitlement();

  useEffect(() => {
    setSession(getSession());
  }, []);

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
      {ent.level !== "none" && (
        <span
          style={{
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: .5,
            color: "#231a08",
            background: "linear-gradient(135deg,#e8c97a,#d9b45b)",
            borderRadius: 999,
            padding: "4px 10px",
          }}
        >
          {ent.level === "premium" ? "PREMIUM" : "IKLAN"}
        </span>
      )}
      <span style={{ fontSize: 12, color: C.sub }}>
        <Link
          href="/profil"
          style={{ fontWeight: 700, color: C.text, textDecoration: "none" }}
        >
          {nama}
        </Link> · tersimpan
      </span>
      <button
        onClick={() => {
          clearSession();
          clearEntitlementCache(); // jangan mewarisi level akun sebelumnya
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
