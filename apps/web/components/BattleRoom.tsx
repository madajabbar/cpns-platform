"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Mode, Question, Subtes } from "../lib/types";
import { isCorrect, chosenScore } from "../lib/questions";
import {
  PLAYER_HP,
  SKILLS,
  buildResult,
  damageToEnemy,
  tkpDamage,
  counterAttackDamage,
} from "../lib/battle";
import {
  PlayerPejuang,
  EnemySprite,
  BossTryOut,
} from "./Sprites";
import Nameplate from "./Nameplate";

type Answer = { q: Question; chosen: string; correct: boolean };
type SkillCounts = { petunjuk: number; perisai: number; elixir: number };

const ADVANCE_MS = 420;
const BOSS_SECONDS = 100 * 60;
const RESULT_KEY = "misinip_result_pending";

const SKILL_LABEL: Record<keyof SkillCounts, string> = {
  petunjuk: "Petunjuk",
  perisai: "Perisai",
  elixir: "Elixir",
};

export default function BattleRoom({
  questions,
  mode,
  initialSubtes,
}: {
  questions: Question[];
  mode: Mode;
  initialSubtes: Subtes;
}) {
  const router = useRouter();
  const isBoss = mode === "boss";

  const enemyMaxHp = useMemo(() => questions.reduce((s, q) => s + q.hp, 0), [questions]);

  const [idx, setIdx] = useState(0);
  const [playerHp, setPlayerHp] = useState(PLAYER_HP);
  const [enemyHp, setEnemyHp] = useState(enemyMaxHp);
  const [combo, setCombo] = useState(0);
  const [skills, setSkills] = useState<SkillCounts>({ ...SKILLS });
  const [shield, setShield] = useState(false);
  const [answered, setAnswered] = useState<Answer[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [hintBest, setHintBest] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [flash, setFlash] = useState<"player" | "enemy" | null>(null);
  const [timeLeft, setTimeLeft] = useState(BOSS_SECONDS);

  const finishedRef = useRef(false);
  const questionsRef = useRef(questions);

  const current: Question | undefined = questions[idx];
  const enemySubtes: Subtes = current?.subtes ?? initialSubtes;
  const remainingCount = questions.length - idx;

  function finish(ans: Answer[]) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const result = buildResult(mode, questionsRef.current, ans);
    try {
      sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
    } catch {
      /* abaikan */
    }
    router.push("/results");
  }

  // selesai saat semua soal terjawab
  useEffect(() => {
    if (questions.length === 0) return;
    if (idx >= questions.length) finish(answered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  // timer boss — auto selesai saat 0
  useEffect(() => {
    if (!isBoss) return;
    const t = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [isBoss]);

  useEffect(() => {
    if (isBoss && timeLeft <= 0) finish(answered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  if (questions.length === 0) {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(#F5E6C8,#EAE0C8)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui,sans-serif" }}>
        <p style={{ color: "#6b5a3a" }}>Belum ada soal untuk mode ini.</p>
      </div>
    );
  }

  function applyEnemyDamage(dmg: number) {
    if (dmg <= 0) return;
    setFlash("enemy");
    setEnemyHp((h) => {
      const nh = h - dmg;
      if (nh <= 0) {
        // musuh kalah di encounter ini; isi ulang ke sisa soal
        return questionsRef.current.slice(idx + 1).reduce((s, q) => s + q.hp, 0);
      }
      return nh;
    });
  }

  function handleIncoming(incoming: number) {
    if (incoming <= 0) return;
    if (shield) {
      setShield(false);
      return;
    }
    setFlash("player");
    setPlayerHp((h) => Math.max(0, h - incoming));
  }

  function answer(chosen: string) {
    if (!current) return;
    if (hidden.includes(chosen)) return;
    const correct = isCorrect(current, chosen);
    const entry: Answer = { q: current, chosen, correct };
    const nextAnswered = [...answered, entry];
    setAnswered(nextAnswered);

    const score = chosenScore(current, chosen);
    if (correct) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      const dmg =
        current.subtes === "TKP" ? tkpDamage(score) : damageToEnemy(current.hp, newCombo);
      applyEnemyDamage(dmg);
    } else {
      setCombo(0);
      const incoming = counterAttackDamage(current.hp, current.subtes, false, score);
      handleIncoming(incoming);
    }

    window.setTimeout(() => {
      setIdx((i) => i + 1);
      setHidden([]);
      setHintBest(null);
      setHintUsed(false);
      setFlash(null);
    }, ADVANCE_MS);
  }

  function usePetunjuk() {
    if (skills.petunjuk <= 0 || hintUsed || !current) return;
    setSkills((s) => ({ ...s, petunjuk: s.petunjuk - 1 }));
    setHintUsed(true);
    if (current.subtes === "TKP") {
      const best = current.opsi.reduce((a, b) => (b.skor > a.skor ? b : a));
      setHintBest(best.kunci);
    } else {
      const wrong = current.opsi.map((o) => o.kunci).filter((k) => k !== current.kunci_jawaban);
      const shuffled = [...wrong].sort(() => Math.random() - 0.5).slice(0, 2);
      setHidden(shuffled);
    }
  }

  function usePerisai() {
    if (skills.perisai <= 0) return;
    setSkills((s) => ({ ...s, perisai: s.perisai - 1 }));
    setShield(true);
  }

  function useElixir() {
    if (skills.elixir <= 0) return;
    setSkills((s) => ({ ...s, elixir: s.elixir - 1 }));
    setPlayerHp((h) => Math.min(PLAYER_HP, h + 25));
  }

  function flee() {
    if (isBoss) return;
    finish(answered);
  }

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");
  const comboLabel = combo > 1 ? `×${(1 + Math.min(0.1 * (combo - 1), 0.5)).toFixed(1)}` : "";

  return (
    <div className="arena">
      <div className="arena-inner">
        {/* header */}
        <div className="topbar">
          <div className="mode-title">
            {mode === "boss" ? "Bos Try Out #1" : mode === "remedial" ? "Remedial" : "Drill"}
          </div>
          {isBoss ? (
            <div className="timer">⏱ {mm}:{ss}</div>
          ) : (
            <button className="btn ghost" onClick={flee}>
              Kabur
            </button>
          )}
        </div>

        {/* stage */}
        <div className="stage">
          <div className="fighter player">
            <Nameplate name="Pejuang" hp={playerHp} maxHp={PLAYER_HP} fill="green" />
            <div className={`sprite ${flash === "player" ? "shake" : ""}`}>
              <PlayerPejuang />
            </div>
          </div>

          <div className="fighter enemy">
            <div className={`sprite enemy-sprite ${flash === "enemy" ? "shake" : ""}`}>
              {isBoss ? (
                <BossTryOut phase={enemySubtes} />
              ) : (
                <EnemySprite subtes={enemySubtes} />
              )}
            </div>
            <Nameplate
              name={
                isBoss
                  ? `Bos Try Out #1 · Fase ${enemySubtes}`
                  : enemySubtes === "TIU"
                    ? "Golem Deret"
                    : enemySubtes === "TKP"
                      ? "Cermin Watak"
                      : "Penjaga Arsip"
              }
              hp={enemyHp}
              maxHp={enemyMaxHp}
              fill="red"
              compact={isBoss}
            />
          </div>
        </div>

        {/* soal */}
        <div className="q-window">
          {!current ? (
            <div style={{ textAlign: "center", color: "#6b5a3a" }}>Menyusun hasil…</div>
          ) : (
            <>
              <div className="q-meta">
                <span>{enemySubtes}</span>
                <span>{current.kesulitan}</span>
                <span>
                  Soal {idx + 1}/{questions.length}
                </span>
                <span className="combo">{combo > 0 ? `Kombo ${combo}${comboLabel}` : ""}</span>
              </div>
              <div className="q-text">{current.pertanyaan}</div>
              <div className="opsi">
                {current.opsi.map((o) => {
                  const hid = hidden.includes(o.kunci);
                  const best = hintUsed && enemySubtes === "TKP" && o.kunci === hintBest;
                  return (
                    <button
                      key={o.kunci}
                      className={`opt ${hid ? "hid" : ""} ${best ? "best" : ""}`}
                      disabled={hid}
                      onClick={() => answer(o.kunci)}
                    >
                      <span className="opt-key">{o.kunci}</span>
                      <span className="opt-text">{o.teks}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* skill + flee */}
        <div className="actions">
          <button className="btn skill" onClick={usePetunjuk} disabled={skills.petunjuk <= 0 || hintUsed}>
            {SKILL_LABEL.petunjuk} ({skills.petunjuk})
          </button>
          <button className="btn skill" onClick={usePerisai} disabled={skills.perisai <= 0 || shield}>
            {SKILL_LABEL.perisai} ({skills.perisai}){shield ? " ✓" : ""}
          </button>
          <button className="btn skill" onClick={useElixir} disabled={skills.elixir <= 0 || playerHp >= PLAYER_HP}>
            {SKILL_LABEL.elixir} ({skills.elixir})
          </button>
          {!isBoss && (
            <button className="btn ghost" onClick={flee}>
              Kabur
            </button>
          )}
        </div>

        {remainingCount > 0 && (
          <div className="remaining">Sisa {remainingCount} soal</div>
        )}
      </div>

      <style>{`
        .arena {
          min-height: 100vh;
          background: linear-gradient(#F5E6C8, #EAE0C8);
          font-family: system-ui, sans-serif;
          color: #3b2f1e;
          padding: 12px;
          box-sizing: border-box;
        }
        .arena-inner { max-width: 520px; margin: 0 auto; }
        .topbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .mode-title { font-weight: 800; font-size: 18px; letter-spacing: .5px; }
        .timer {
          background: #3b2f1e; color: #fff; padding: 4px 12px; border-radius: 99px;
          font-variant-numeric: tabular-nums; font-weight: 700;
        }
        .stage {
          position: relative; display: flex; justify-content: space-between; align-items: flex-start;
          background: rgba(255,255,255,.35); border: 2px solid #d9c9a4; border-radius: 20px;
          padding: 14px 18px 18px; margin-bottom: 12px; min-height: 180px;
        }
        .fighter { display: flex; flex-direction: column; align-items: center; gap: 6px; }
        .fighter.player { align-items: center; }
        .fighter.enemy { align-items: center; }
        .sprite { width: 120px; }
        .enemy-sprite { width: 130px; }
        .enemy-sprite svg { filter: drop-shadow(0 8px 10px rgba(60,45,20,.25)); }
        .shake { animation: shake .35s; }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        .q-window {
          background: #fffdf6; border: 2px solid #d9c9a4; border-radius: 16px;
          padding: 14px 16px; margin-bottom: 12px; box-shadow: 0 4px 14px rgba(90,70,30,.08);
        }
        .q-meta { display: flex; gap: 8px; font-size: 10px; font-weight: 700; color: #8a744f; margin-bottom: 8px; flex-wrap: wrap; align-items: center; }
        .q-meta .combo { color: #c0562e; margin-left: auto; }
        .q-text { font-size: 15px; line-height: 1.45; margin-bottom: 12px; }
        .opsi { display: flex; flex-direction: column; gap: 8px; }
        .opt {
          display: flex; align-items: flex-start; gap: 8px; text-align: left;
          background: #fbf4e4; border: 1.5px solid #d9c9a4; border-radius: 12px;
          padding: 9px 12px; font: inherit; color: #3b2f1e; cursor: pointer;
          transition: transform .1s, border-color .15s, opacity .2s;
        }
        .opt:hover { border-color: #b59a63; transform: translateY(-1px); }
        .opt:active { transform: translateY(0); }
        .opt.hid { opacity: .35; text-decoration: line-through; cursor: not-allowed; }
        .opt.best { border-color: #3f8f4f; background: #eaf5e8; box-shadow: 0 0 0 2px rgba(63,143,79,.25); }
        .opt-key {
          flex: none; width: 26px; height: 26px; border-radius: 8px;
          background: #d9c9a4; color: #3b2f1e; font-weight: 800; font-size: 13px;
          display: flex; align-items: center; justify-content: center;
        }
        .opt-text { font-size: 13.5px; line-height: 1.4; }
        .actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .btn {
          font: inherit; font-weight: 700; border-radius: 12px; padding: 9px 14px;
          cursor: pointer; border: 1.5px solid transparent; transition: transform .1s, opacity .15s;
        }
        .btn:hover { transform: translateY(-1px); }
        .btn:active { transform: translateY(0); }
        .btn:disabled { opacity: .4; cursor: not-allowed; transform: none; }
        .btn.skill { background: #c9a86a; color: #3b2f1e; border-color: #b59a63; }
        .btn.ghost { background: transparent; border-color: #b59a63; color: #5f4c2a; }
        .remaining { text-align: center; font-size: 11px; color: #8a744f; margin-top: 8px; }
        @media (max-width: 420px) {
          .arena { padding: 8px; }
          .stage { padding: 10px 12px 14px; min-height: 150px; }
          .sprite { width: 92px; }
          .enemy-sprite { width: 100px; }
          .sprite svg { width: 100%; height: auto; }
          .q-window { padding: 12px; }
          .q-text { font-size: 14px; }
          .opt { padding: 8px 10px; }
          .opt-text { font-size: 12.5px; }
          .btn { padding: 8px 10px; font-size: 12.5px; }
          .actions { gap: 6px; }
          .mode-title { font-size: 15px; }
        }
      `}</style>
    </div>
  );
}
