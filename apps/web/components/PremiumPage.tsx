"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, apiFetch } from "../lib/api";
import { getSession } from "../lib/auth";
import { useEntitlement } from "../lib/entitlement";
import AuthPrompt from "./AuthPrompt";
import {
  MONETIZATION,
  currentPriceDisplay,
} from "../lib/monetization";
import { PRODUCT_NAME } from "../lib/brand";

const C = {
  bg: "#f5f5f7",
  card: "#ffffff",
  text: "#1d1d1f",
  sub: "#6e6e73",
  accent: "#0071e3",
  accentText: "#fff",
  border: "#e8e8ed",
  green: "#1a7f37",
};

function fmtDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const BENEFITS: { icon: string; title: string; desc: string }[] = [
  {
    icon: "🏆",
    title: "Try Out #2 penuh",
    desc: "Satu try out tambahan 110 soal setara ujian sungguhan.",
  },
  {
    icon: "⚔️",
    title: "Latihan tanpa batas",
    desc: "Drill lintas menara tanpa kuota harian.",
  },
  {
    icon: "📖",
    title: "Pembahasan lengkap",
    desc: "Uraian tiap soal untuk memahami alasan tiap jawaban.",
  },
  {
    icon: "🛡️",
    title: "Akses satu musim",
    desc: "Berlaku sampai akhir musim: " + (MONETIZATION.seasonEndDate || "—"),
  },
];

export default function PremiumPage() {
  const router = useRouter();
  const ent = useEntitlement();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [authPrompt, setAuthPrompt] = useState(false);
  const session = getSession();
  const isPremium = ent.premiumUntil !== null;

  async function buy() {
    const s = getSession();
    if (!s) {
      // Checkout WAJIB akun — arahkan via dialog Kak Nara + parameter kembali.
      setAuthPrompt(true);
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const res = await apiFetch<{ paymentUrl: string }>("/payments/checkout", {
        method: "POST",
        token: s.token,
        body: { email: s.user.email },
      });
      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
      } else {
        setErr("Tidak menerima tautan pembayaran. Coba lagi.");
      }
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Gagal membuat pesanan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
    <main
      style={{
        background: C.bg,
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        color: C.text,
      }}
    >
      <div style={{ maxWidth: 620, margin: "0 auto", padding: "40px 20px 64px" }}>
        <Link
          href="/main"
          style={{ color: C.accent, fontSize: 14, textDecoration: "none" }}
        >
          ← Kembali
        </Link>

        {/* Hero */}
        <div style={{ margin: "28px 0 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1, color: C.sub, marginBottom: 8 }}>
            {PRODUCT_NAME}
          </div>
          {!MONETIZATION.paymentsEnabled ? (
            <>
              <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.15, margin: 0 }}>
                Premium — segera hadir
              </h1>
              <div style={{ marginTop: 12, fontSize: 16, lineHeight: 1.6, color: C.sub }}>
                Kami sedang menyiapkan paket Premium. Nantikan pembukaan untuk
                akses penuh semua konten.
              </div>
              <div
                style={{
                  marginTop: 28,
                  background: C.card,
                  border: `1px solid ${C.border}`,
                  borderRadius: 18,
                  padding: "22px 24px",
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 700 }}>Status premium</div>
                <div style={{ marginTop: 6, fontSize: 14, color: C.sub }}>
                  Belum dibuka — kembali lagi nanti.
                </div>
              </div>
            </>
          ) : (
            <>
              <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.15, margin: 0 }}>
                Premium — latihan penuh
              </h1>
              <div style={{ marginTop: 12, fontSize: 16, lineHeight: 1.6, color: C.sub }}>
                Buka seluruh konten perjalananmu menuju NIP.
              </div>
            </>
          )}
        </div>

        {MONETIZATION.paymentsEnabled && (
          <>
            {/* Status premium */}
            <div
              style={{
                background: isPremium ? "#eefaf1" : C.card,
                border: `1px solid ${isPremium ? "#b7e3c4" : C.border}`,
                borderRadius: 18,
                padding: "18px 20px",
                marginBottom: 20,
              }}
            >
              {isPremium ? (
                <>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.green }}>
                    ✓ Premium aktif
                  </div>
                  <div style={{ marginTop: 4, fontSize: 14, color: C.sub }}>
                    Berlaku sampai {fmtDate(ent.premiumUntil)}.
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>Status premium</div>
                  <div style={{ marginTop: 4, fontSize: 14, color: C.sub }}>
                    {session ? "Belum aktif." : "Masuk untuk melihat status premiummu."}
                  </div>
                </>
              )}
            </div>

            {/* Manfaat */}
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
              Yang kamu dapatkan
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {BENEFITS.map((b) => (
                <div
                  key={b.title}
                  style={{
                    display: "flex",
                    gap: 14,
                    background: C.card,
                    border: `1px solid ${C.border}`,
                    borderRadius: 16,
                    padding: "16px 18px",
                    alignItems: "flex-start",
                  }}
                >
                  <div style={{ fontSize: 24 }}>{b.icon}</div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{b.title}</div>
                    <div style={{ fontSize: 13.5, color: C.sub, marginTop: 3, lineHeight: 1.5 }}>
                      {b.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Harga + CTA */}
            <div
              style={{
                marginTop: 24,
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 20,
                padding: "24px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 40, fontWeight: 800 }}>
                {currentPriceDisplay()}
              </div>
              <div style={{ marginTop: 6, fontSize: 13.5, color: C.sub }}>
                sekali bayar · satu musim · batalkan kapan saja
              </div>

              {isPremium ? (
                <div
                  style={{
                    marginTop: 18,
                    fontSize: 14,
                    fontWeight: 700,
                    color: C.green,
                  }}
                >
                  Kamu sudah memiliki Premium.
                </div>
              ) : (
                <button
                  onClick={buy}
                  disabled={busy}
                  style={{
                    marginTop: 18,
                    width: "100%",
                    padding: "15px 18px",
                    borderRadius: 14,
                    border: "none",
                    background: C.accent,
                    color: C.accentText,
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: busy ? "wait" : "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {busy
                    ? "Menyiapkan pembayaran…"
                    : session
                      ? "Beli Premium"
                      : "Masuk untuk Membeli"}
                </button>
              )}
              {!session && (
                <div style={{ marginTop: 10, fontSize: 12.5, color: C.sub }}>
                  Tamu diarahkan masuk sebelum checkout.
                </div>
              )}
              {err && (
                <div style={{ marginTop: 12, fontSize: 13, color: "#d70015" }}>
                  {err}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
    {authPrompt && (
      <AuthPrompt
        target="/premium"
        intro="Checkout butuh akun, Pejuang — agar langganan premiummu tertaut ke akun."
        onClose={() => setAuthPrompt(false)}
      />
    )}
    </>
  );
}
