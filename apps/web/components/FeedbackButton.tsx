"use client";

import { useState } from "react";
import { apiFetch } from "../lib/api";
import { getToken } from "../lib/auth";

const KATEGORI = [
  { value: "saran", label: "Saran" },
  { value: "bug", label: "Bug" },
  { value: "soal", label: "Soal" },
  { value: "lainnya", label: "Lainnya" },
] as const;

/**
 * Tombol "Kirim Masukan" + formulir feedback (IOFI-20261220-05).
 * Boleh kirim tanpa login; bila login token ikut terkirim agar API
 * mengaitkan masukan ke akun. Dipakai di footer dan halaman profil.
 */
export default function FeedbackButton({
  variant = "footer",
}: {
  variant?: "footer" | "profil";
}) {
  const [open, setOpen] = useState(false);
  const [kategori, setKategori] = useState<string>("saran");
  const [pesan, setPesan] = useState("");
  const [kontak, setKontak] = useState("");
  const [status, setStatus] = useState<"idle" | "kirim" | "sukses" | "gagal">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("kirim");
    setError("");
    try {
      await apiFetch("/feedback", {
        method: "POST",
        token: getToken(),
        body: {
          kategori,
          pesan: pesan.trim(),
          kontak: kontak.trim() || undefined,
        },
      });
      setStatus("sukses");
      setPesan("");
      setKontak("");
    } catch {
      setStatus("gagal");
      setError("Masukan belum terkirim. Coba lagi sebentar lagi ya.");
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    border: "1.5px solid var(--line)",
    borderRadius: 12,
    padding: "10px 12px",
    fontSize: 14,
    background: "var(--panel)",
    color: "var(--ink)",
    fontFamily: "inherit",
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setStatus("idle");
        }}
        style={
          variant === "footer"
            ? {
                background: "none",
                border: "none",
                padding: 0,
                color: "#6b7280",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
              }
            : {
                background: "var(--panel)",
                color: "var(--a)",
                border: "1.5px dashed var(--line)",
                borderRadius: 12,
                padding: "10px 20px",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
                minHeight: 44,
              }
        }
      >
        Kirim Masukan
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kirim Masukan"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(28,35,51,.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={() => setOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={onSubmit}
            style={{
              background: "var(--panel)",
              color: "var(--ink)",
              borderRadius: 20,
              padding: "22px 20px",
              width: "100%",
              maxWidth: 440,
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 18px 50px rgba(16,24,40,.25)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Kirim Masukan</h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setOpen(false)}
                style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--muted)", minWidth: 40, minHeight: 40 }}
              >
                ×
              </button>
            </div>
            {status === "sukses" ? (
              <div>
                <p style={{ fontSize: 14, lineHeight: 1.6 }}>
                  Terima kasih! Masukanmu sudah kami terima dan akan kami baca.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  style={{ background: "var(--a)", color: "#fff", border: "none", borderRadius: 12, padding: "10px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer", minHeight: 44 }}
                >
                  Tutup
                </button>
              </div>
            ) : (
              <>
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "16px 0 6px" }}>
                  Kategori
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {KATEGORI.map((k) => (
                    <button
                      key={k.value}
                      type="button"
                      aria-pressed={kategori === k.value}
                      onClick={() => setKategori(k.value)}
                      style={{
                        border: kategori === k.value ? "2px solid var(--a)" : "1.5px solid var(--line)",
                        background: "var(--panel)",
                        color: "var(--ink)",
                        borderRadius: 999,
                        padding: "8px 16px",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        minHeight: 40,
                        fontFamily: "inherit",
                      }}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>
                <label htmlFor="feedback-pesan" style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "16px 0 6px" }}>
                  Pesan
                </label>
                <textarea
                  id="feedback-pesan"
                  required
                  minLength={3}
                  maxLength={2000}
                  rows={5}
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder="Ceritakan saran, bug, atau soal yang bermasalah…"
                  style={{ ...inputStyle, resize: "vertical" }}
                />
                <label htmlFor="feedback-kontak" style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "16px 0 6px" }}>
                  Kontak (opsional)
                </label>
                <input
                  id="feedback-kontak"
                  maxLength={200}
                  value={kontak}
                  onChange={(e) => setKontak(e.target.value)}
                  placeholder="Email / nomor WA bila mau dibalas"
                  style={{ ...inputStyle, minHeight: 44 }}
                />
                {status === "gagal" && (
                  <p role="alert" style={{ color: "var(--a)", fontSize: 13, fontWeight: 600 }}>
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={status === "kirim" || pesan.trim().length < 3}
                  style={{
                    marginTop: 18,
                    width: "100%",
                    background: "var(--a)",
                    color: "#fff",
                    border: "none",
                    borderRadius: 12,
                    padding: "12px 20px",
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: "pointer",
                    minHeight: 48,
                    fontFamily: "inherit",
                    opacity: status === "kirim" || pesan.trim().length < 3 ? 0.6 : 1,
                  }}
                >
                  {status === "kirim" ? "Mengirim…" : "Kirim Masukan"}
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </>
  );
}
