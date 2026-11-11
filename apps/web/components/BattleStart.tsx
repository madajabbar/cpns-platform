"use client";

import { useEffect, useMemo, useState } from "react";
import type { Mode, Question, Subtes } from "../lib/types";
import { type TryoutId } from "../lib/questions";
import { findFloor } from "../lib/towers";
import { loadProgress, saveProgress } from "../lib/progress";
import { useEntitlement } from "../lib/entitlement";
import { ApiError, apiFetch } from "../lib/api";
import { clearSession, getToken, isAuthenticated } from "../lib/auth";
import BattleRoom from "./BattleRoom";
import IntroCard from "./IntroCard";
import ContentGate from "./ContentGate";
import AuthPrompt from "./AuthPrompt";
import { DEFAULT_TRACK } from "../lib/tracks";
import { subtesNama } from "../lib/trackconfig";

/**
 * D-SIT-6: soal battle sepenuhnya dari API GET /battle/questions (JWT).
 * Bundel soal lokal dihapus dari build web; server yang menegakkan gerbang
 * kuota/entitlement (403 → ContentGate), auth (401 → login), dan penyajian.
 */
export default function BattleStart({
  mode,
  subtes,
  topikKey,
  tryoutId = 1,
  track = DEFAULT_TRACK,
}: {
  mode: Mode;
  subtes: Subtes;
  topikKey?: string;
  tryoutId?: TryoutId;
  track?: string;
}) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [stage, setStage] = useState<"intro" | "battle">("intro");
  const [plain, setPlain] = useState(() => loadProgress(track).plainMode ?? false);
  const [gate, setGate] = useState<null | { title: string; desc: string }>(null);
  const [authPrompt, setAuthPrompt] = useState(false);
  const [error, setError] = useState<null | string>(null);
  const [retry, setRetry] = useState(0);
  const [auth, setAuth] = useState(() => isAuthenticated());
  const ent = useEntitlement();

  const floor = useMemo(() => findFloor(topikKey, track), [topikKey, track]);

  // Tujuan kembali pasca-login = battle dengan konfigurasi saat ini.
  const battleTarget = useMemo(() => {
    const p = new URLSearchParams({ mode, subtes, track });
    if (topikKey) p.set("topik", topikKey);
    p.set("tryout", String(tryoutId));
    return `/battle?${p.toString()}`;
  }, [mode, subtes, topikKey, tryoutId, track]);

  useEffect(() => {
    if (!ent.loaded) return;
    if (!auth) {
      setAuthPrompt(true);
      return;
    }
    let alive = true;
    (async () => {
      setError(null);
      setGate(null);
      try {
        const p = new URLSearchParams({ mode, track });
        if (mode === "drill" && topikKey) {
          p.set("topik", topikKey);
        } else if (mode !== "remedial") {
          p.set("subtes", subtes);
        }
        if (mode === "boss") p.set("tryout", String(tryoutId));
        if (mode === "remedial") {
          const wrong = loadProgress(track).wrongIds;
          if (wrong.length) p.set("qids", wrong.join(","));
        }
        const qs = await apiFetch<Question[]>(`/battle/questions?${p.toString()}`, {
          token: getToken(),
        });
        if (!alive) return;
        setQuestions(qs);
        setStage("intro");
      } catch (e) {
        if (!alive) return;
        if (e instanceof ApiError) {
          if (e.status === 401) {
            clearSession();
            setAuth(false);
            setAuthPrompt(true);
          } else if (e.status === 403) {
            setQuestions(null);
            setGate({ title: "Gerbang Terkunci", desc: e.message });
          } else {
            setError(e.message || "Gagal memuat soal.");
          }
        } else {
          setError("Gagal memuat soal. Periksa koneksi.");
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [mode, subtes, topikKey, tryoutId, track, auth, ent.loaded, retry]);

  function togglePlain(v: boolean) {
    setPlain(v);
    try {
      saveProgress({ ...loadProgress(track), plainMode: v }, track);
    } catch {
      /* abaikan */
    }
  }

  function retryLoad() {
    setRetry((n) => n + 1);
  }

  if (gate) {
    return (
      <ContentGate
        title={gate.title}
        desc={gate.desc}
        track={track}
        onClose={() => {
          setGate(null);
          setRetry((n) => n + 1);
        }}
      />
    );
  }

  if (authPrompt) {
    return (
      <AuthPrompt
        target={battleTarget}
        intro="Bermain butuh akun, Pejuang — agar progresmu tersimpan."
        onClose={() => setAuthPrompt(false)}
      />
    );
  }

  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(#F5E6C8,#EAE0C8)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui,sans-serif",
          color: "#6b5a3a",
          gap: 12,
          padding: "0 20px",
          textAlign: "center",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 16 }}>{error}</div>
        <button
          onClick={retryLoad}
          style={{
            padding: "9px 18px",
            borderRadius: 10,
            border: "1px solid #6b5a3a",
            background: "transparent",
            color: "#6b5a3a",
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (!questions) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(#F5E6C8,#EAE0C8)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui,sans-serif",
          color: "#6b5a3a",
          gap: 8,
          padding: "0 20px",
          textAlign: "center",
        }}
      >
        <div>Memuat…</div>
      </div>
    );
  }

  // Lantai drill tanpa soal (API mengembalikan kosong) → status disiapkan.
  const floorPreparing = mode === "drill" && !!floor && questions.length === 0;
  if (floorPreparing) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(#F5E6C8,#EAE0C8)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui,sans-serif",
          color: "#6b5a3a",
          gap: 8,
          padding: "0 20px",
          textAlign: "center",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 16 }}>{floor?.nama}</div>
        <div>Soal lantai ini sedang disiapkan.</div>
      </div>
    );
  }

  const totalHp = questions.reduce((s, q) => s + q.hp, 0);
  const isBoss = mode === "boss";
  const isRemedial = mode === "remedial";

  // identitas kartu intro
  const bossLabel = `Try Out #${tryoutId}`;
  const isUtbkSub = !["TWK", "TIU", "TKP"].includes(subtes);
  const enemyName = isBoss
    ? `Bos ${bossLabel}`
    : floor
      ? floor.musuh
      : subtes === "TIU"
        ? "Golem Deret"
        : subtes === "TKP"
          ? "Cermin Watak"
          : subtes === "TWK"
            ? "Penjaga Arsip"
            : subtesNama(track, subtes);
  const towerName = isBoss
    ? isUtbkSub ? "Puncak Simulasi UTBK" : "Puncak Perjalanan"
    : floor
      ? floor.menara
      : subtes === "TIU"
        ? "Menara Aritmetika"
        : subtes === "TKP"
          ? "Menara Watak"
          : subtes === "TWK"
            ? "Menara Cinta Tanah Air"
            : "Menara Subtes";
  const enemyMeta = isBoss
    ? isUtbkSub ? "Tujuh fase · simulasi penuh" : "Tiga fase · 110 soal"
    : floor
      ? floor.deskripsi
      : subtes === "TIU"
        ? "Golem · Arsitek Angka"
        : subtes === "TKP"
          ? "Cermin · Pantulan Watak"
          : subtes === "TWK"
            ? "Arsiparis · Batu Garuda"
            : isUtbkSub ? "Latihan · Subtes" : "Arsiparis";

  if (stage === "intro") {
    return (
      <IntroCard
        mode={mode}
        subtes={subtes}
        tryoutId={tryoutId}
        track={track}
        enemyName={enemyName}
        towerName={towerName}
        enemyMeta={enemyMeta}
        questionCount={questions.length}
        totalHp={totalHp}
        plain={plain}
        onTogglePlain={togglePlain}
        onStart={() => setStage("battle")}
      />
    );
  }

  return (
    <BattleRoom
      questions={questions}
      mode={mode}
      initialSubtes={subtes}
      plain={plain}
      floor={isRemedial ? undefined : floor}
      tryoutId={isBoss ? tryoutId : undefined}
      track={track}
    />
  );
}
