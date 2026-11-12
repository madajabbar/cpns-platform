"use client";

import { useEffect, useState } from "react";
import { getSession, type AuthSession } from "../lib/auth";
import { loadProgress, saveProgress } from "../lib/progress";
import { lbList, lbMine, lbSetVisible } from "../lib/leaderboard";
import { DEFAULT_TRACK } from "../lib/tracks";

const C = {
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  border: "#eef1f6",
};

interface LBRow {
  userId: string;
  nama: string | null;
  xp: number;
  level: number;
  bossScore: number;
}

export default function LeaderboardPanel() {
  const [rows, setRows] = useState<LBRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Baca sesi HANYA di client (server merender tamu) agar hydration bersih.
  const [session, setSession] = useState<AuthSession | null>(null);
  const [visible, setVisible] = useState(true);
  const [nameDraft, setNameDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSession(getSession());
  }, []);

  async function refreshBoard() {
    try {
      const data = await lbList(DEFAULT_TRACK, 50);
      setRows(data);
      setError("");
    } catch {
      setError("Papan tidak dapat dimuat");
    }
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      await refreshBoard();
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Muat preferensi opt-out dari server HANYA setelah sesi tersedia (client-only).
  // Sebelumnya efek baca sesi di closure yang masih null → pilihan tidak pernah
  // dipulihkan, jadi checkbox selalu balik ke true setelah reload. Kini sumber
  // kebenaran = server; reload/perangkat baru ikut pilihan tersimpan.
  useEffect(() => {
    if (!session) return;
    let alive = true;
    (async () => {
      try {
        const me = await lbMine(session.token);
        if (alive && me) setVisible(me.visible);
      } catch {
        /* belum ada baris — default visible */
      }
    })();
    return () => {
      alive = false;
    };
  }, [session]);

  async function toggleVisible(v: boolean) {
    if (!session) return;
    setVisible(v);
    try {
      await lbSetVisible(session.token, v);
      await refreshBoard();
    } catch {
      setVisible(!v);
    }
  }

  async function saveName() {
    if (!session) return;
    const name = nameDraft.trim();
    if (!name) return;
    setSaving(true);
    try {
      const p = loadProgress();
      saveProgress({ ...p, name });
      await refreshBoard();
    } catch {
      // biarkan — pengguna bisa coba lagi
    } finally {
      setSaving(false);
    }
  }

  const myId = session?.user.id;

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 20,
        padding: 24,
        boxShadow: "0 1px 3px rgba(16,24,40,.06)",
        border: `1px solid ${C.border}`,
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>Papan Peringkat</div>
        <div style={{ fontSize: 12, color: C.sub }}>50 besar · login</div>
      </div>

      {session && (
        <div
          style={{
            background: "#f7f9fc",
            borderRadius: 12,
            padding: "12px 14px",
            marginBottom: 12,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.text, cursor: "pointer" }}>
            <input type="checkbox" checked={visible} onChange={(e) => toggleVisible(e.target.checked)} />
            Tampilkan saya di papan peringkat
          </label>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Nama tampil di papan"
              style={{
                flex: "1 1 140px",
                minWidth: 0,
                border: `1px solid ${C.border}`,
                borderRadius: 9,
                padding: "7px 10px",
                fontSize: 13,
                fontFamily: "inherit",
              }}
            />
            <button
              onClick={saveName}
              disabled={saving}
              style={{
                background: C.accent,
                color: "#fff",
                border: "none",
                borderRadius: 9,
                padding: "8px 12px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              {saving ? "Menyimpan…" : "Simpan Nama"}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ fontSize: 13, color: C.sub }}>Memuat…</div>
      ) : error ? (
        <div style={{ fontSize: 13, color: C.sub }}>{error}</div>
      ) : rows.length === 0 ? (
        <div style={{ fontSize: 13, color: C.sub, fontStyle: "italic" }}>
          Belum ada peserta.
        </div>
      ) : (
        <div>
          {rows.map((r, i) => {
            const mine = Boolean(myId && r.userId === myId);
            return (
              <div
                key={r.userId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: mine ? "#eef2ff" : "transparent",
                  border: mine ? `1px solid ${C.accent}` : "1px solid transparent",
                }}
              >
                <div style={{ width: 28, textAlign: "center", fontWeight: 700, color: i < 3 ? C.accent : C.sub }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: C.text,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r.nama || "Pejuang"}
                    {mine && <span style={{ color: C.accent, fontWeight: 800 }}> · kamu</span>}
                  </div>
                  <div style={{ fontSize: 11, color: C.sub }}>Lv {r.level}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{r.xp} XP</div>
                  <div style={{ fontSize: 11, color: C.sub }}>Bos {r.bossScore}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
