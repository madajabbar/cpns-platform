"use client";

import { useEffect, useState } from "react";
import { sound } from "../lib/sound";

/** Kontrol audio global (bisu + volume) — di-mount di layout root. */
export default function SoundControls() {
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(() => sound.isMuted());
  const [vol, setVol] = useState(() => sound.getVolume());

  useEffect(() => {
    sound.init();
  }, []);

  const toggleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen((v) => !v);
  };

  return (
    <div style={{ position: "fixed", bottom: 12, right: 12, zIndex: 9990, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {open && (
          <div style={{ background: "rgba(10,14,32,.94)", border: "1px solid rgba(217,180,91,.45)", borderRadius: 10, padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={vol}
              aria-label="Volume"
              onChange={(e) => {
                const v = Number(e.target.value);
                setVol(v);
                sound.setVolume(v);
                if (muted) {
                  setMuted(false);
                  sound.setMuted(false);
                }
              }}
              style={{ width: 120, accentColor: "#d9b45b" }}
            />
            <div style={{ fontSize: 11, color: "#cbb478", textAlign: "center", letterSpacing: ".3px" }}>
              {Math.round(vol * 100)}%
            </div>
          </div>
        )}
        <button
          aria-label="Bisukan / nyalakan suara"
          onClick={() => {
            const m = !muted;
            setMuted(m);
            sound.setMuted(m);
          }}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "rgba(10,14,32,.88)",
            color: "#efe8d8",
            border: "1.5px solid rgba(217,180,91,.55)",
            cursor: "pointer",
            fontSize: 17,
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 10px rgba(0,0,0,.5)",
          }}
        >
          {muted ? "🔇" : "🔊"}
        </button>
        <button
          aria-label="Buka pengaturan volume"
          onClick={toggleOpen}
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: "rgba(10,14,32,.88)",
            color: "#cbb478",
            border: "1px solid rgba(217,180,91,.4)",
            cursor: "pointer",
            fontSize: 13,
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {open ? "▲" : "▼"}
        </button>
      </div>
    </div>
  );
}
