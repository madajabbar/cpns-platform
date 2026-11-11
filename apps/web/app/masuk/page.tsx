"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError, apiFetch } from "../../lib/api";
import { setSession } from "../../lib/auth";
import { syncAfterLogin } from "../../lib/sync";
import GoogleLoginButton from "../../components/google-login-button";
import BackButton from "../../components/BackButton";

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  border: "#eef1f6",
  red: "#e0454f",
};

const input: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 14px",
  borderRadius: 12,
  border: `1px solid ${C.border}`,
  fontSize: 15,
  color: C.text,
  background: "#fff",
  outline: "none",
};

export default function MasukPage() {
  return (
    <Suspense fallback={<div style={{ fontFamily: "system-ui,sans-serif", padding: 40, textAlign: "center" }}>Memuat…</div>}>
      <MasukForm />
    </Suspense>
  );
}

function MasukForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  // Redirect pasca-login: kembalikan ke tujuan semula bila aman (path internal),
  // fallback /main. Cegah open-redirect.
  function targetReturn(): string {
    const raw = searchParams.get("kembali");
    if (raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("://")) {
      return raw;
    }
    return "/main";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const res = await apiFetch<{ token: string; user: { id: string; email: string; nama: string | null; jenjang: string | null; prodiId: string | null } }>(
        "/auth/login",
        { method: "POST", body: { email, password } },
      );
      setSession({ token: res.token, user: res.user });
      await syncAfterLogin(); // migrasi + LWW
      router.push(targetReturn());
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Gagal masuk. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      style={{
        background: C.bg,
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        color: C.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
      }}
    >
      <BackButton fallback="/" style={{ position: "absolute", top: 16, left: 16 }} />
      <div
        style={{
          background: C.card,
          borderRadius: 24,
          padding: "32px 28px",
          maxWidth: 400,
          width: "100%",
          boxShadow: "0 8px 30px rgba(16,24,40,.08)",
          border: `1px solid ${C.border}`,
        }}
      >
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>
          Masuk
        </h1>
        <div style={{ fontSize: 14, color: C.sub, marginBottom: 24 }}>
          Lanjutkan perjuanganmu, progres tersimpan aman.
        </div>

        <form onSubmit={onSubmit}>
          <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kamu@email.com"
            style={{ ...input, marginBottom: 16 }}
          />

          <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
            style={{ ...input, marginBottom: 20 }}
          />

          {err ? (
            <div style={{ fontSize: 13, color: C.red, marginBottom: 12 }}>{err}</div>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: 14,
              border: "none",
              background: C.accent,
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              cursor: busy ? "not-allowed" : "pointer",
              opacity: busy ? 0.7 : 1,
            }}
          >
            {busy ? "Memproses…" : "Masuk"}
          </button>
        </form>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "20px 0",
            color: C.sub,
            fontSize: 13,
          }}
        >
          <span style={{ flex: 1, height: 1, background: C.border }} />
          atau
          <span style={{ flex: 1, height: 1, background: C.border }} />
        </div>
        <GoogleLoginButton />

        <div style={{ fontSize: 14, color: C.sub, marginTop: 20, textAlign: "center" }}>
          Belum punya akun?{" "}
          <Link href="/daftar" style={{ color: C.accent, fontWeight: 600, textDecoration: "none" }}>
            Daftar
          </Link>
        </div>
      </div>
    </main>
  );
}
