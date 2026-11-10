"use client";

import { GOOGLE_SSO_ENABLED, googleAuthUrl } from "../lib/google-sso";

/**
 * Tombol "Lanjutkan dengan Google" (gaya resmi Google: logo G + teks).
 * Dirender hanya bila NEXT_PUBLIC_GOOGLE_SSO_ENABLED=true.
 */
export default function GoogleLoginButton() {
  if (!GOOGLE_SSO_ENABLED) return null;
  return (
    <a
      href={googleAuthUrl()}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        width: "100%",
        padding: "12px 14px",
        borderRadius: 14,
        border: "1px solid #dadce0",
        background: "#ffffff",
        color: "#1f1f1f",
        fontFamily: "Roboto, system-ui, -apple-system, 'Segoe UI', sans-serif",
        fontSize: 15,
        fontWeight: 500,
        textDecoration: "none",
        boxSizing: "border-box",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#f8f9fa")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#ffffff")}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M19.99 10.23c0-.68-.06-1.34-.18-1.98H10.2v3.75h5.51c-.24 1.28-.96 2.37-2.05 3.1v2.58h3.32c1.94-1.79 3.01-4.42 3.01-7.45z"
        />
        <path
          fill="#34A853"
          d="M10.2 20c2.77 0 5.09-.92 6.78-2.49l-3.32-2.58c-.92.62-2.1.98-3.46.98-2.66 0-4.91-1.8-5.71-4.22H1.07v2.66A10.2 10.2 0 0 0 10.2 20z"
        />
        <path
          fill="#FBBC05"
          d="M4.49 11.69A6.13 6.13 0 0 1 4.49 8.4V5.74H1.07a10.2 10.2 0 0 0 0 9.16l3.42-2.66z"
        />
        <path
          fill="#EA4335"
          d="M10.2 3.96c1.5 0 2.85.52 3.91 1.53l2.93-2.93A10.2 10.2 0 0 0 1.07 5.74l3.42 2.66c.8-2.42 3.05-4.22 5.71-4.22z"
        />
      </svg>
      <span>Lanjutkan dengan Google</span>
    </a>
  );
}
