"use client";

import { useEffect, useMemo, useState } from "react";
import type { Mode, Question, Subtes } from "../lib/types";
import { bossQuestions, drillQuestions, questionsByIds, type TryoutId } from "../lib/questions";
import { findFloor, floorQuestions, floorAvailable } from "../lib/towers";
import { loadProgress, saveProgress } from "../lib/progress";
import BattleRoom from "./BattleRoom";
import IntroCard from "./IntroCard";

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

  const floor = useMemo(() => findFloor(topikKey), [topikKey]);

  // Lantai tanpa tag topik tersedia (pool jujur tidak mengarang soal).
  const floorPreparing = !!floor && !floorAvailable(floor);

  useEffect(() => {
    let q: Question[];
    if (mode === "boss") {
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
    setQuestions(q);
    setStage("intro");
  }, [mode, subtes, floor, tryoutId]);

  function togglePlain(v: boolean) {
    setPlain(v);
    try {
      saveProgress({ ...loadProgress(), plainMode: v });
    } catch {
      /* abaikan */
    }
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
    />
  );
}
