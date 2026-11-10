"use client";

import { useEffect, useMemo, useState } from "react";
import type { Mode, Question, Subtes } from "../lib/types";
import { bossQuestions, drillQuestions, questionsByIds, type TryoutId } from "../lib/questions";
import { findFloor, floorQuestions, floorAvailable } from "../lib/towers";
import { loadProgress, saveProgress } from "../lib/progress";
import { useEntitlement } from "../lib/entitlement";
import { MONETIZATION } from "../lib/monetization";
import { isAuthenticated } from "../lib/auth";
import BattleRoom from "./BattleRoom";
import IntroCard from "./IntroCard";
import ContentGate from "./ContentGate";
import AuthPrompt from "./AuthPrompt";

export default function BattleStart({
  mode,
  subtes,
  topikKey,
  tryoutId = 1,
}: {
  mode: Mode;
  subtes: Subtes;
  topikKey?: string;
  tryoutId?: TryoutId;
}) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [stage, setStage] = useState<"intro" | "battle">("intro");
  const [plain, setPlain] = useState(() => loadProgress().plainMode ?? false);
  const [gate, setGate] = useState<null | { title: string; desc: string }>(null);
  const [authPrompt, setAuthPrompt] = useState(false);
  const ent = useEntitlement();

  const floor = useMemo(() => findFloor(topikKey), [topikKey]);

  // Tujuan kembali pasca-login = battle dengan konfigurasi saat ini.
  const battleTarget = useMemo(() => {
    const p = new URLSearchParams({ mode, subtes });
    if (topikKey) p.set("topik", topikKey);
    p.set("tryout", String(tryoutId));
    return `/battle?${p.toString()}`;
  }, [mode, subtes, topikKey, tryoutId]);

  // Lantai tanpa tag topik tersedia (pool jujur tidak mengarang soal).
  const floorPreparing = !!floor && !floorAvailable(floor);

  useEffect(() => {
    if (!ent.loaded) return;
    let q: Question[];

    if (mode === "boss") {
      if (tryoutId === 2 && ent.level === "none") {
        setQuestions(null);
        setGate({
          title: "Try Out #2",
          desc: "Gerbang kedua hanya terbuka untuk Premium atau akses iklan 24 jam.",
        });
        return;
      }
      q = bossQuestions(tryoutId);
    } else if (mode === "remedial") {
      // but soal salah hanya ada di localStorage (klien)
      q = questionsByIds(loadProgress().wrongIds);
    } else if (floor) {
      // drill terfokus lantai — filter pool by topik
      q = floorQuestions(floor);
    } else {
      q = drillQuestions(subtes);
    }

    // Kuota drill harian untuk pengguna gratis.
    if (mode === "drill" && ent.level === "none") {
      const p = loadProgress();
      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const used = p.drillDay === today ? (p.drillUsed ?? 0) : 0;
      const remaining = Math.max(0, MONETIZATION.freeDrillDailyLimit - used);
      if (remaining === 0) {
        setQuestions(null);
        setGate({
          title: "Kuota latihan habis",
          desc: `Latihan gratis dibatasi ${MONETIZATION.freeDrillDailyLimit} soal per hari. Buka Premium atau tonton iklan untuk tanpa batas.`,
        });
        return;
      }
      q = q.slice(0, remaining);
      saveProgress({ ...p, drillDay: today, drillUsed: used + q.length });
    }

    setQuestions(q);
    setStage("intro");
  }, [mode, subtes, floor, tryoutId, ent.loaded, ent.level]);

  function togglePlain(v: boolean) {
    setPlain(v);
    try {
      saveProgress({ ...loadProgress(), plainMode: v });
    } catch {
      /* abaikan */
    }
  }

  if (gate) {
    return (
      <ContentGate
        title={gate.title}
        desc={gate.desc}
        onClose={() => setGate(null)}
      />
    );
  }

  if (!questions || floorPreparing) {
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
        {floorPreparing ? (
          <>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{floor?.nama}</div>
            <div>Soal lantai ini sedang disiapkan.</div>
          </>
        ) : (
          <div>Memuat…</div>
        )}
      </div>
    );
  }

  const totalHp = questions.reduce((s, q) => s + q.hp, 0);
  const isBoss = mode === "boss";
  const isRemedial = mode === "remedial";

  // identitas kartu intro
  const bossLabel = `Try Out #${tryoutId}`;
  const enemyName = isBoss
    ? `Bos ${bossLabel}`
    : floor
      ? floor.musuh
      : subtes === "TIU"
        ? "Golem Deret"
        : subtes === "TKP"
          ? "Cermin Watak"
          : "Penjaga Arsip";
  const towerName = isBoss
    ? "Puncak Perjalanan"
    : floor
      ? floor.menara
      : subtes === "TIU"
        ? "Menara Aritmetika"
        : subtes === "TKP"
          ? "Menara Watak"
          : "Menara Cinta Tanah Air";
  const enemyMeta = isBoss
    ? "Tiga fase · 110 soal"
    : floor
      ? floor.deskripsi
      : subtes === "TIU"
        ? "Golem · Arsitek Angka"
        : subtes === "TKP"
          ? "Cermin · Pantulan Watak"
          : "Arsiparis · Batu Garuda";

  if (authPrompt) {
    return (
      <AuthPrompt
        target={battleTarget}
        intro="Bermain butuh akun, Pejuang — agar progresmu tersimpan."
        onClose={() => setAuthPrompt(false)}
      />
    );
  }

  if (stage === "intro") {
    return (
      <IntroCard
        mode={mode}
        subtes={subtes}
        tryoutId={tryoutId}
        enemyName={enemyName}
        towerName={towerName}
        enemyMeta={enemyMeta}
        questionCount={questions.length}
        totalHp={totalHp}
        plain={plain}
        onTogglePlain={togglePlain}
        onStart={() => {
          if (!isAuthenticated()) {
            setAuthPrompt(true);
            return;
          }
          setStage("battle");
        }}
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
    />
  );
}
