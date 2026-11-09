"use client";

import { useEffect, useState } from "react";
import type { Mode, Question, Subtes } from "../lib/types";
import { bossQuestions, drillQuestions, questionsByIds } from "../lib/questions";
import { loadProgress } from "../lib/progress";
import BattleRoom from "./BattleRoom";

export default function BattleStart({
  mode,
  subtes,
}: {
  mode: Mode;
  subtes: Subtes;
}) {
  const [questions, setQuestions] = useState<Question[] | null>(null);

  useEffect(() => {
    let q: Question[];
    if (mode === "boss") {
      q = bossQuestions();
    } else if (mode === "remedial") {
      // but soal salah hanya ada di localStorage (klien)
      q = questionsByIds(loadProgress().wrongIds);
    } else {
      q = drillQuestions(subtes);
    }
    setQuestions(q);
  }, [mode, subtes]);

  if (!questions) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(#F5E6C8,#EAE0C8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui,sans-serif",
          color: "#6b5a3a",
        }}
      >
        Memuat…
      </div>
    );
  }

  return <BattleRoom questions={questions} mode={mode} initialSubtes={subtes} />;
}
