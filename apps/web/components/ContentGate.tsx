"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adProvider } from "../lib/adProvider";
import { getSession } from "../lib/auth";
import { apiFetch } from "../lib/api";
import { useEntitlement } from "../lib/entitlement";

const C = {
  bg: "#0a0e1e",
  card: "rgba(16,20,40,.95)",
  border: "rgba(217,180,91,.45)",
  gold: "#d9b45b",
  text: "#fff6e0",
  sub: "#8a7a5c",
};

export default function ContentGate({
  title,
  desc,
  onClose,
}: {
  title: string;
  desc: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { refresh } = useEntitlement();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "err" | "info"; text: string } | null>(
    null,
  );

  async function watchAd() {
    const session = getSession();
    if (!session) {
      router.push("/masuk");
      return;
    }
    const prov = adProvider();
    if (!prov) {
      setMsg({ kind: "info", text: "Iklan belum tersedia saat ini. Coba lagi nanti." });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const done = await prov.showRewarded();
      if (!done) {
        setMsg({ kind: "info", text: "Iklan belum selesai. Akses belum dibuka." });
        return;
      }
      await apiFetch("/me/entitlements/rewarded-ad", {
        method: "POST",
        token: session.token,
      });
      const s = await refresh();
      if (s.level !== "none") onClose();
    } catch {
      setMsg({ kind: "err", text: "Gagal membuka akses iklan. Coba lagi." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(6,8,18,.68)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 20px",
        zIndex: 60,
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          background: C.card,
          border: `1.5px solid ${C.border}`,
          borderRadius: 18,
          padding: "26px 24px",
          maxWidth: 380,
          width: "100%",
          boxShadow: "0 24px 60px rgba(0,0,0,.55)",
          color: C.text,
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Tutup"
          style={{
            position: "absolute",
            top: 12,
            right: 14,
            background: "transparent",
            border: "none",
            color: C.sub,
            fontSize: 20,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          ×
        </button>

        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 2,
            color: C.gold,
            marginBottom: 6,
            textTransform: "uppercase",
          }}
        >
          Gerbang Terkunci
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{title}</div>
        <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "#cbb478", marginBottom: 20 }}>
          {desc}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Link
            href="/premium"
            style={{
              display: "block",
              textAlign: "center",
              padding: "14px 16px",
              borderRadius: 13,
              background: C.gold,
              color: "#231a08",
              fontWeight: 800,
              fontSize: 14,
              textDecoration: "none",
            }}
          >
            Buka Premium
          </Link>
          <button
            onClick={watchAd}
            disabled={busy}
            style={{
              display: "block",
              width: "100%",
              textAlign: "center",
              padding: "13px 16px",
              borderRadius: 13,
              background: "rgba(255,255,255,.05)",
              color: "#efe8d8",
              fontWeight: 700,
              fontSize: 13.5,
              cursor: busy ? "wait" : "pointer",
              border: "1px solid rgba(217,180,91,.5)",
              fontFamily: "inherit",
            }}
          >
            {busy ? "Memutar iklan…" : "Tonton Iklan · akses 24 jam"}
          </button>
        </div>

        {msg && (
          <div
            style={{
              marginTop: 14,
              fontSize: 12.5,
              lineHeight: 1.45,
              color: msg.kind === "err" ? "#f2707a" : "#cbb478",
              textAlign: "center",
            }}
          >
            {msg.text}
          </div>
        )}
      </div>
    </div>
  );
}
