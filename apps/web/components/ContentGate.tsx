"use client";
import { DEFAULT_TRACK } from "../lib/tracks";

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
  track = DEFAULT_TRACK,
}: {
  title: string;
  desc: string;
  onClose: () => void;
  track?: string;
}) {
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
          Semua Gratis
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{title}</div>
        <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "#cbb478", marginBottom: 20 }}>
          {desc}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              display: "block",
              width: "100%",
              textAlign: "center",
              padding: "14px 16px",
              borderRadius: 13,
              background: C.gold,
              color: "#231a08",
              fontWeight: 800,
              fontSize: 14,
              cursor: "pointer",
              border: "none",
              fontFamily: "inherit",
            }}
          >
            Lanjut
          </button>
        </div>
      </div>
    </div>
  );
}
