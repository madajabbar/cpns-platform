"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties, MouseEvent } from "react";

interface BackButtonProps {
  /** Rute induk ketika tidak ada riwayat dalam aplikasi. */
  fallback: string;
  /** Gaya untuk latar gelap (dunia UTBK, hasil battle). */
  invert?: boolean;
  /** Label tombol dikustomisasi. */
  label?: string;
  /** Override gaya inline (misal margin). */
  style?: CSSProperties;
}

/**
 * Tombol kembali bersama. Router.back() bila ada riwayat dalam aplikasi
 * (referrer same-origin + history>1); selain itu jatuh ke rute induk.
 * Gaya Apple-clean, target sentuh >= 44px.
 */
export default function BackButton({ fallback, invert = false, label = "Kembali", style }: BackButtonProps) {
  const router = useRouter();

  function onClick(e: MouseEvent) {
    e.preventDefault();
    let canGoBack = false;
    try {
      canGoBack = window.history.length > 1 && document.referrer.startsWith(window.location.origin);
    } catch {
      canGoBack = false;
    }
    if (canGoBack) router.back();
    else router.push(fallback);
  }

  const c = invert
    ? { color: "#cbb478", hover: "#fff6e0", bg: "rgba(0,0,0,.28)", border: "rgba(217,180,91,.35)" }
    : { color: "#6b7280", hover: "#1c2333", bg: "rgba(255,255,255,.8)", border: "#e6e6eb" };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        minHeight: 44,
        padding: "10px 14px",
        borderRadius: 999,
        border: `1px solid ${c.border}`,
        background: c.bg,
        color: c.color,
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        fontSize: 14,
        fontWeight: 600,
        lineHeight: 1,
        cursor: "pointer",
        textDecoration: "none",
        transition: "color .15s, background .15s",
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = c.hover;
        e.currentTarget.style.background = invert ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.04)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = c.color;
        e.currentTarget.style.background = c.bg;
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      {label}
    </button>
  );
}
