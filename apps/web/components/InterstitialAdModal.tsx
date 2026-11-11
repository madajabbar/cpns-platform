"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ADS_CONFIG } from "@/lib/ads";

const COUNTDOWN_S = 5;
const PUBS = "ca-pub-3076536281094521";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function InterstitialAdModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [left, setLeft] = useState(COUNTDOWN_S);
  const [canClose, setCanClose] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const adIsReal =
    ADS_CONFIG.enabled && ADS_CONFIG.slotFormasi && process.env.NODE_ENV === "production";

  // Hitung mundur + kunci scroll body (tidak menggeser tata letak di belakang).
  useEffect(() => {
    if (!open) return;
    setLeft(COUNTDOWN_S);
    setCanClose(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const iv = setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          clearInterval(iv);
          setCanClose(true);
          return 0;
        }
        return n - 1;
      });
    }, 1000);
    return () => {
      clearInterval(iv);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Fokus pindah ke tombol tutup saat hitung mundur selesai.
  useEffect(() => {
    if (open && canClose) closeRef.current?.focus();
  }, [open, canClose]);

  // Esc hanya berfungsi setelah hitung mundur.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && canClose) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, canClose, onClose]);

  // Kampanye AdSense: push setelah unit terpasang.
  useEffect(() => {
    if (!open || !adIsReal) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* abaikan */
    }
  }, [open, adIsReal]);

  // Fokus terkurung wajar (Tab tetap di dalam dialog).
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const node = rootRef.current;
      if (!node) return;
      const els = node.querySelectorAll<HTMLElement>('button, a[href], ins, [tabindex]:not([tabindex="-1"])');
      if (els.length === 0) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [],
  );

  if (!open) return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={adIsReal ? "Iklan" : "Simulasi Iklan"}
      onKeyDown={onKeyDown}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(15,18,32,.72)",
        padding: 20,
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 18,
          maxWidth: 480,
          width: "100%",
          padding: 24,
          boxSizing: "border-box",
          boxShadow: "0 16px 48px rgba(0,0,0,.28)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 15, fontWeight: 800, color: "#1c2333" }}>
            {adIsReal ? "Iklan" : "Simulasi Iklan"}
          </span>
          <button
            ref={closeRef}
            onClick={onClose}
            disabled={!canClose}
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              border: `1px solid ${canClose ? "#eef1f6" : "#eef1f6"}`,
              background: canClose ? "#4a6cf7" : "#eef1f6",
              color: canClose ? "#fff" : "#9aa3b2",
              fontWeight: 700,
              fontSize: 13,
              cursor: canClose ? "pointer" : "not-allowed",
            }}
          >
            {canClose ? "Lewati ✕" : `${left}s`}
          </button>
        </div>
        <div
          style={{
            minHeight: 180,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f2f4f8",
            borderRadius: 12,
            border: "1px dashed #cbd2dd",
            padding: 16,
            textAlign: "center",
          }}
        >
          {adIsReal ? (
            <ins
              className="adsbygoogle"
              style={{ display: "block" }}
              data-ad-client={PUBS}
              data-ad-slot={ADS_CONFIG.slotFormasi}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          ) : (
            <div style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>
              <b style={{ color: "#9aa3b2" }}>Simulasi Iklan</b>
              <br />
              Unit AdSense asli muncul di sini saat slot terisi & mode produksi.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
