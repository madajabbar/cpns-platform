"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError, apiFetch } from "../../../lib/api";
import { setSession } from "../../../lib/auth";
import { syncAfterLogin } from "../../../lib/sync";

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  border: "#eef1f6",
  red: "#e0454f",
};

export default function MasukGooglePage() {
  return (
    <Suspense
      fallback={
        <div style={{ fontFamily: "system-ui,sans-serif", padding: 40, textAlign: "center" }}>
          Memuat…
        </div>
      }
    >
      <MasukGoogleForm />
    </Suspense>
  );
}

function MasukGoogleForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [err, setErr] = useState("");

  // Redirect pasca-login: kembalikan ke tujuan semula bila aman (path internal),
  // fallback /main. Cegah open-redirect.
  function targetReturn(): string {
    const raw = searchParams.get("kembali");
    if (raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("://")) {
      return raw;
    }
    return "/main";
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const code = searchParams.get("code");
      if (!code) {
        setErr("Tautan Login Google tidak valid atau telah kedaluwarsa.");
        return;
      }
      try {
        const res = await apiFetch<{
          token: string;
          user: { id: string; email: string; nama: string | null; jenjang: string | null; prodiId: string | null };
        }>("/auth/google/exchange", { method: "POST", body: { code } });
        if (cancelled) return;
        setSession({ token: res.token, user: res.user });
        await syncAfterLogin(); // migrasi progres tamu + LWW
        if (!cancelled) router.replace(targetReturn());
      } catch (e) {
        if (cancelled) return;
        setErr(e instanceof ApiError ? e.message : "Login Google gagal. Coba lagi.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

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
      }}
    >
      <div
        style={{
          background: C.card,
          borderRadius: 24,
          padding: "32px 28px",
          maxWidth: 400,
          width: "100%",
          boxShadow: "0 8px 30px rgba(16,24,40,.08)",
          border: `1px solid ${C.border}`,
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 8px" }}>Memproses Login Google…</h1>
        <div style={{ fontSize: 14, color: C.sub, minHeight: 44 }}>
          {err || "Menyiapkan sesimu, sebentar lagi."}
        </div>
        {err ? (
          <Link
            href="/masuk"
            style={{ color: C.accent, fontWeight: 600, textDecoration: "none", fontSize: 14 }}
          >
            Kembali ke halaman masuk
          </Link>
        ) : null}
      </div>
    </main>
  );
}
