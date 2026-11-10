"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Mode, Question, Subtes } from "../lib/types";
import type { TryoutId } from "../lib/questions";
import type { Floor } from "../lib/towers";
import { apiFetch } from "../lib/api";
import { getToken } from "../lib/auth";
import {
  PLAYER_HP,
  SKILLS,
  buildResult,
  damageToEnemy,
  tkpDamage,
  counterAttackDamage,
} from "../lib/battle";
import { loadProgress, levelOf } from "../lib/progress";
import { PlayerPejuang, EnemySprite, BossTryOut } from "./Sprites";
import Nameplate from "./Nameplate";
import { sound } from "../lib/sound";
import { DEFAULT_TRACK } from "../lib/tracks";
import { bossMinutes, subtesNama } from "../lib/trackconfig";

type Answer = {
  q: Question;
  chosen: string;
  correct: boolean;
  skor?: number;
  kunci_jawaban?: string;
  pembahasan?: string;
};
type SkillCounts = { petunjuk: number; perisai: number; elixir: number };
type DmgFx = { id: number; target: "player" | "enemy"; value: number };

// Respons POST /battle/check (sumber kebenaran benar/salah per-jawaban).
interface CheckAnswer {
  benar: boolean;
  kunci_jawaban: string;
  pembahasan: string;
  skor: number;
  skor_maksimal: number;
}

const ADVANCE_MS = 900;
const RESULT_KEY = "misinip_result_pending";

const SKILL_LABEL: Record<keyof SkillCounts, string> = {
  petunjuk: "Petunjuk",
  perisai: "Perisai",
  elixir: "Elixir",
};

// Latar arena per subtes — gradien lama tetap jadi fallback bila gambar gagal dimuat.
const ARENA_ART: Record<string, string> = {
  TWK: "/art/battle-twk-arsip.jpg",
  TIU: "/art/battle-tiu-golem.jpg",
  TKP: "/art/battle-tkp-cermin.jpg",
};
// Subtes utbk (belum ada art sendiri) memakai golem generik.
const ARENA_FALLBACK = "/art/battle-tiu-golem.jpg";

export default function BattleRoom({
  questions,
  mode,
  initialSubtes,
  plain = false,
  floor,
  tryoutId,
  track = DEFAULT_TRACK,
}: {
  questions: Question[];
  mode: Mode;
  initialSubtes: Subtes;
  plain?: boolean;
  floor?: (Floor & { subtes: Subtes }) | undefined;
  tryoutId?: TryoutId;
  track?: string;
}) {
  const router = useRouter();
  const isBoss = mode === "boss";
  const isPlain = plain;
  const bossLabel = isBoss ? `Try Out #${tryoutId ?? 1}` : "";

  const enemyMaxHp = useMemo(() => questions.reduce((s, q) => s + q.hp, 0), [questions]);

  const [playerLevel] = useState(() => levelOf(loadProgress(track)));
  const [idx, setIdx] = useState(0);
  const [playerHp, setPlayerHp] = useState(PLAYER_HP);
  const [enemyHp, setEnemyHp] = useState(enemyMaxHp);
  const [combo, setCombo] = useState(0);
  const [skills, setSkills] = useState<SkillCounts>({ ...SKILLS });
  const [shield, setShield] = useState(false);
  const [answered, setAnswered] = useState<Answer[]>([]);
  const [checking, setChecking] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const [hintUsed, setHintUsed] = useState(false);
  const [flash, setFlash] = useState<"player" | "enemy" | null>(null);
  const [attackAnim, setAttackAnim] = useState<"player" | "enemy" | null>(null);
  const [dmgFx, setDmgFx] = useState<DmgFx | null>(null);
  const [enemyDefeated, setEnemyDefeated] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() =>
    isBoss ? bossMinutes(track) * 60 : 0,
  );

  const finishedRef = useRef(false);
  const questionsRef = useRef(questions);
  const prevPhaseRef = useRef(initialSubtes);

  // Drama bos: banner intro, transisi fase, layar menang/kalah.
  const [bossIntro, setBossIntro] = useState(isBoss && !isPlain);
  const [phaseBanner, setPhaseBanner] = useState<string | null>(null);
  const [endScreen, setEndScreen] = useState<"victory" | "defeat" | null>(null);

  // Segmen bar HP bos = banyaknya subtes berbeda dalam rute ini.
  const phaseList = useMemo(() => {
    const seen: Subtes[] = [];
    for (const q of questions) if (!seen.includes(q.subtes)) seen.push(q.subtes);
    return seen;
  }, [questions]);

  const current: Question | undefined = questions[idx];
  const enemySubtes: Subtes = current?.subtes ?? initialSubtes;
  const remainingCount = questions.length - idx;

  const enemyName = floor
    ? floor.musuh
    : isBoss
      ? `Bos ${bossLabel}`
      : enemySubtes === "TIU"
        ? "Golem Deret"
        : enemySubtes === "TKP"
          ? "Cermin Watak"
          : enemySubtes === "TWK"
            ? "Penjaga Arsip"
            : subtesNama(track, enemySubtes);

  const enemyMeta = floor
    ? floor.menara
    : isBoss
      ? `Fase ${enemySubtes}`
      : enemySubtes === "TIU"
        ? "Golem · Arsitek Angka"
        : enemySubtes === "TKP"
          ? "Cermin · Pantulan Watak"
          : enemySubtes === "TWK"
            ? "Arsiparis · Batu Garuda"
            : "Latihan · Subtes";

  function commitResult(ans: Answer[]) {
    const result = buildResult(mode, questionsRef.current, ans, tryoutId, track);
    try {
      sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
    } catch {
      /* abaikan */
    }
    router.push("/results");
  }

  function finish(ans: Answer[]) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (!isPlain) {
      // Layar menang/kalah beranimasi dulu sebelum pindah ke hasil.
      const won = playerHp > 0;
      setEndScreen(won ? "victory" : "defeat");
      sound.jingle(won ? "victory" : "defeat");
      window.setTimeout(() => commitResult(ans), 1600);
      return;
    }
    commitResult(ans);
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

  // BGM sesuai konteks (drill vs bos)
  useEffect(() => {
    sound.requestMusic(isBoss ? "boss" : "battle");
    return () => sound.stopMusic();
  }, [isBoss]);

  // Auto-tutup banner intro bos.
  useEffect(() => {
    if (!bossIntro) return;
    const t = window.setTimeout(() => setBossIntro(false), 1800);
    return () => window.clearTimeout(t);
  }, [bossIntro]);

  // Auto-tutup banner transisi fase.
  useEffect(() => {
    if (!phaseBanner) return;
    const t = window.setTimeout(() => setPhaseBanner(null), 1400);
    return () => window.clearTimeout(t);
  }, [phaseBanner]);

  // Deteksi ganti subtes (fase) di mode bos → banner fase + efek bar HP.
  useEffect(() => {
    if (isPlain || !current || mode !== "boss") return;
    if (current.subtes !== prevPhaseRef.current) {
      prevPhaseRef.current = current.subtes;
      setPhaseBanner(current.subtes);
    }
  }, [current, mode, isPlain, enemySubtes]);

  if (questions.length === 0) {
    return (
      <div className="arena arena-empty">
        <p>Belum ada soal untuk mode ini.</p>
      </div>
    );
  }

  // Mode Ujian Polos — tampilan bersih, engine/penilaian identik.
  if (isPlain) {
    const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    const ss = String(timeLeft % 60).padStart(2, "0");
    const title = isBoss
      ? bossLabel
      : mode === "remedial"
        ? "Kamp Perbaikan"
        : `Latihan ${enemySubtes}`;
    return (
      <div className="exam">
        <div className="exam-bar">
          <div className="exam-title">{title}</div>
          {isBoss ? (
            <div className="exam-timer">⏱ {mm}:{ss}</div>
          ) : (
            <button className="exam-flee" onClick={flee}>
              Keluar
            </button>
          )}
        </div>
        <div className="exam-progress">
          Soal {idx + 1} / {questions.length}
        </div>
        {!current ? (
          <div className="exam-done">Menyusun hasil…</div>
        ) : (
          <div className="exam-card" key={idx}>
            <div className="exam-meta">
              <span>{enemySubtes}</span>
              <span>{current.kesulitan}</span>
            </div>
            <div className="exam-q">{current.pertanyaan}</div>
            <div className="exam-opsi">
              {current.opsi.map((o) => (
                <button
                  key={o.kunci}
                  className="exam-opt"
                  disabled={checking !== null}
                  onClick={() => answer(o.kunci)}
                >
                  <span className="exam-key">{o.kunci}</span>
                  <span className="exam-text">{checking === o.kunci ? "Menilai…" : o.teks}</span>
                </button>
              ))}
            </div>
            {err && <div className="exam-err">{err}</div>}
          </div>
        )}
        <style>{`
          .exam {
            min-height: 100dvh; background: #eef1f6; color: #1c2333;
            font-family: system-ui, sans-serif; display: flex; flex-direction: column;
            padding: 16px; box-sizing: border-box;
          }
          .exam-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
          .exam-title { font-weight: 800; font-size: 16px; letter-spacing: .4px; }
          .exam-timer { background: #fff; border: 1px solid #dde3ec; border-radius: 99px; padding: 5px 14px; font-weight: 700; font-variant-numeric: tabular-nums; }
          .exam-flee { font: inherit; font-weight: 700; font-size: 13px; background: #fff; border: 1px solid #dde3ec; border-radius: 10px; padding: 6px 14px; cursor: pointer; }
          .exam-flee:hover { background: #f5f7fa; }
          .exam-progress { text-align: center; font-size: 12px; color: #6b7280; margin-bottom: 12px; }
          .exam-card {
            background: #fff; border-radius: 16px; padding: 20px 18px;
            box-shadow: 0 1px 3px rgba(16,24,40,.06); border: 1px solid #eef1f6;
            max-width: 680px; width: 100%; margin: 0 auto;
          }
          .exam-meta { display: flex; gap: 8px; font-size: 12px; font-weight: 700; color: #6b7280; margin-bottom: 10px; }
          .exam-q { font-size: 16px; line-height: 1.5; margin-bottom: 16px; }
          .exam-opsi { display: flex; flex-direction: column; gap: 9px; }
          .exam-opt {
            display: flex; align-items: flex-start; gap: 10px; text-align: left;
            background: #fafbfc; border: 1.5px solid #e3e8ef;
            border-radius: 10px; padding: 10px 12px; font: inherit; color: #1c2333;
            cursor: pointer; transition: border-color .15s, background .15s;
          }
          .exam-opt:hover { border-color: #4a6cf7; background: #f3f6ff; }
          .exam-key { flex: none; width: 26px; height: 26px; border-radius: 8px; background: #4a6cf7; color: #fff; font-weight: 800; font-size: 13px; display: flex; align-items: center; justify-content: center; }
          .exam-text { font-size: 14px; line-height: 1.4; }
          .exam-err { text-align: center; font-size: 12.5px; font-weight: 700; color: #c0392b; margin-top: 10px; }
          .exam-done { text-align: center; color: #6b7280; padding: 40px 0; }
          @media (max-width: 430px) { .exam-q { font-size: 14px; } .exam-text { font-size: 13px; } }
        `}</style>
      </div>
    );
  }

  function applyEnemyDamage(dmg: number) {
    if (dmg <= 0) return;
    setFlash("enemy");
    setEnemyHp((h) => {
      const nh = h - dmg;
      if (nh <= 0) {
        setEnemyDefeated(true);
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

  async function answer(chosen: string) {
    if (!current) return;
    if (hidden.includes(chosen)) return;
    if (checking) return;
    const token = getToken();
    if (!token) return;
    setChecking(chosen);
    let res: CheckAnswer;
    try {
      res = await apiFetch<CheckAnswer>("/battle/check", {
        method: "POST",
        token,
        body: { questionId: current.id, kunci: chosen },
      });
    } catch {
      setChecking(null);
      setErr("Penilaian gagal. Coba lagi.");
      window.setTimeout(() => setErr(null), 1800);
      return;
    }
    setChecking(null);

    // benar/skor dari server — sumber kebenaran, bukan dari payload serve.
    const correct = res.benar;
    const score = res.skor;
    const entry: Answer = {
      q: current,
      chosen,
      correct,
      skor: score,
      kunci_jawaban: res.kunci_jawaban,
      pembahasan: res.pembahasan,
    };
    const nextAnswered = [...answered, entry];
    setAnswered(nextAnswered);

    if (!isPlain) sound.sfx("select");
    if (correct) {
      // adegan/animasi hanya di mode battle; engine & penilaian identik.
      if (!isPlain) {
        const newCombo = combo + 1;
        setCombo(newCombo);
        sound.sfx(newCombo >= 3 ? "crit" : "hit");
        const dmg =
          current.subtes === "TKP" ? tkpDamage(score) : damageToEnemy(current.hp, newCombo);
        setAttackAnim("player");
        applyEnemyDamage(dmg);
        if (dmg > 0) setDmgFx({ id: Date.now(), target: "enemy", value: dmg });
      }
    } else {
      setCombo(0);
      if (!isPlain) {
        const incoming = counterAttackDamage(current.hp, current.subtes, false, score);
        setAttackAnim("enemy");
        sound.sfx("counter");
        handleIncoming(incoming);
        if (!shield && incoming > 0) {
          sound.sfx("hurt");
          setDmgFx({ id: Date.now(), target: "player", value: incoming });
        }
      }
    }

    window.setTimeout(() => {
      setIdx((i) => i + 1);
      setHidden([]);
      setHintUsed(false);
      setFlash(null);
      setAttackAnim(null);
      setDmgFx(null);
      setEnemyDefeated(false);
    }, ADVANCE_MS);
  }

  function usePetunjuk() {
    if (skills.petunjuk <= 0 || hintUsed || !current) return;
    sound.sfx("skill");
    setSkills((s) => ({ ...s, petunjuk: s.petunjuk - 1 }));
    setHintUsed(true);
    // Petunjuk: sembunyikan 2 opsi acak. Tidak memakai skor/kunci opsi
    // (keduanya tidak lagi dipertontonkan server — D-SIT-7).
    const opts = current.opsi.map((o) => o.kunci);
    const shuffled = [...opts].sort(() => Math.random() - 0.5).slice(0, 2);
    setHidden(shuffled);
  }

  function usePerisai() {
    if (skills.perisai <= 0) return;
    sound.sfx("skill");
    setSkills((s) => ({ ...s, perisai: s.perisai - 1 }));
    setShield(true);
  }

  function useElixir() {
    if (skills.elixir <= 0) return;
    sound.sfx("skill");
    setSkills((s) => ({ ...s, elixir: s.elixir - 1 }));
    setPlayerHp((h) => Math.min(PLAYER_HP, h + 25));
  }

  function flee() {
    if (isBoss) return;
    commitResult(answered);
  }

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");
  const comboLabel = combo > 1 ? `×${(1 + Math.min(0.1 * (combo - 1), 0.5)).toFixed(1)}` : "";
  const playerKO = playerHp <= 0;
  const enemyKO = enemyDefeated;

  return (
    <div className="arena">
      <div className="arena-scene">
        {/* latar adegan */}
        <div className={`bg bg-${enemySubtes.toLowerCase()}`}>
          <div className="bg-art" style={{ backgroundImage: `url(${ARENA_ART[enemySubtes] ?? ARENA_FALLBACK})` }} />
        </div>
        <div className="vignette" />

        {/* header */}
        <div className="topbar">
          <div className="mode-title">
            {mode === "boss" ? `Bos ${bossLabel}` : mode === "remedial" ? "Remedial" : "Drill"}
          </div>
          {isBoss ? (
            <div className="timer">⏱ {mm}:{ss}</div>
          ) : (
            <button className="btn ghost" onClick={flee}>
              Kabur
            </button>
          )}
        </div>

        {/* adegan */}
        <div className="stage">
          <div className="fighter player">
            <div className="nameplate-wrap">
              <Nameplate name="Pejuang" meta={`Lv ${playerLevel}`} hp={playerHp} maxHp={PLAYER_HP} fill="green" />
            </div>
            {combo > 0 && (
              <div className="hud-combo" key={combo}>
                KOMBO {combo}{comboLabel}
              </div>
            )}
            <div className={`sprite-act player-act ${attackAnim === "player" ? "plunge" : ""} ${flash === "player" ? "crit" : ""} ${playerKO ? "ko" : ""}`}>
              <div className="sprite">
                <PlayerPejuang />
              </div>
            </div>
          </div>

          <div className="fighter enemy">
            <div className={`sprite-act enemy-act ${attackAnim === "enemy" ? "elunge" : ""} ${flash === "enemy" ? "crit" : ""} ${enemyKO ? "defeat" : ""}`}>
              <div className="sprite">
                {isBoss ? <BossTryOut phase={enemySubtes} /> : <EnemySprite subtes={enemySubtes} />}
              </div>
            </div>
            <div className="nameplate-wrap">
              <Nameplate
                name={enemyName}
                meta={enemyMeta}
                hp={enemyHp}
                maxHp={enemyMaxHp}
                fill="red"
                compact={isBoss}
                segments={phaseList.length > 1 ? phaseList.length : 1}
                segBreak={!!phaseBanner}
              />
            </div>
          </div>

          {dmgFx && (
            <div key={dmgFx.id} className={`dmgfx dmg-${dmgFx.target}`}>
              {dmgFx.value}
            </div>
          )}
        </div>

        {playerKO && <div className="dim-overlay" />}

        {bossIntro && (
          <div className="bossintro">
            <span className="bossintro-word">BOS</span>
            <b className="bossintro-name">{enemyName}</b>
          </div>
        )}

        {phaseBanner && <div className="phaseban" key={phaseBanner}>{phaseBanner}</div>}

        {/* jendela perintah klasik */}
        <div className="cmd-window">
          <div className="cmd-menu" role="group" aria-label="Perintah">
            <button className="cmd-item" onClick={usePetunjuk} disabled={skills.petunjuk <= 0 || hintUsed}>
              {SKILL_LABEL.petunjuk} ({skills.petunjuk})
            </button>
            <button className="cmd-item" onClick={usePerisai} disabled={skills.perisai <= 0 || shield}>
              {SKILL_LABEL.perisai} ({skills.perisai}){shield ? " ✓" : ""}
            </button>
            <button className="cmd-item" onClick={useElixir} disabled={skills.elixir <= 0 || playerHp >= PLAYER_HP}>
              {SKILL_LABEL.elixir} ({skills.elixir})
            </button>
            {!isBoss && (
              <button className="cmd-item" onClick={flee}>
                Kabur
              </button>
            )}
          </div>

          {!current ? (
            <div className="q-pending">Menyusun hasil…</div>
          ) : (
            <div className="q-panel" key={idx}>
              <div className="q-meta">
                <span>{enemySubtes}</span>
                <span>{current.kesulitan}</span>
                <span>Soal {idx + 1}/{questions.length}</span>
              </div>
              <div className="q-text">{current.pertanyaan}</div>
              <div className="opsi">
                {current.opsi.map((o) => {
                  const hid = hidden.includes(o.kunci);
                  const busyNow = checking === o.kunci;
                  return (
                    <button
                      key={o.kunci}
                      className={`opt ${hid ? "hid" : ""}`}
                      disabled={hid || checking !== null}
                      onClick={() => answer(o.kunci)}
                    >
                      <span className="opt-key">{o.kunci}</span>
                      <span className="opt-text">{busyNow ? "Menilai…" : o.teks}</span>
                    </button>
                  );
                })}
              </div>
              {err && <div className="q-err">{err}</div>}
              {remainingCount > 0 && <div className="q-remaining">Sisa {remainingCount} soal</div>}
            </div>
          )}
        </div>

        {endScreen && (
          <div className={`endscreen endscreen-${endScreen}`}>
            <div className="endscreen-title">
              {endScreen === "victory" ? "MENANG" : "KALAH"}
            </div>
            <div className="endscreen-sub">
              {endScreen === "victory" ? "Musuh tumbang!" : "Pejuang gugur…"}
            </div>
          </div>
        )}
      </div>

      <style>{`
        :root {
          --lunge: .6s;
          --gold: #d9b45b;
          --gold-dim: #8a744f;
          --panel: rgba(8, 12, 30, .84);
          --ink: #efe8d8;
        }
        .arena {
          min-height: 100dvh;
          font-family: system-ui, sans-serif;
          color: var(--ink);
        }
        .arena-empty {
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(#F5E6C8, #EAE0C8); color: #6b5a3a;
        }
        .arena-scene {
          position: relative; min-height: 100dvh;
          display: flex; flex-direction: column;
          padding: 10px 12px 12px; box-sizing: border-box; overflow: hidden;
        }
        .bg { position: absolute; inset: 0; background-size: cover; background-position: center; background-repeat: no-repeat; }
        .bg-art { position: absolute; inset: 0; background-size: cover; background-position: center; background-repeat: no-repeat; }
        .bg-tiu { background-color: #1d2733; }
        .bg-twk { background: radial-gradient(120% 90% at 50% 8%, #3a3f4c 0%, #23262f 45%, #12141b 100%); }
        .bg-tkp { background: radial-gradient(120% 90% at 50% 8%, #4a3a6e 0%, #322948 45%, #181126 100%); }
        .bg-twk::after, .bg-tkp::after {
          content: ""; position: absolute; left: 5%; right: 5%; top: 6%; bottom: 30%;
          background: linear-gradient(160deg, rgba(255,255,255,.05), rgba(255,255,255,0) 60%);
          border: 1px solid rgba(255,255,255,.06); border-radius: 8px;
          box-shadow: 0 0 60px rgba(255,255,255,.04) inset;
          transform: perspective(600px) rotateX(8deg);
        }
        .vignette { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(120% 120% at 50% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,.42) 100%); }

        .topbar { position: relative; z-index: 5; display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
        .mode-title { font-weight: 800; font-size: 17px; letter-spacing: .5px; color: #f5eddb; text-shadow: 0 1px 3px rgba(0,0,0,.7); }
        .timer { background: rgba(0,0,0,.45); color: #ffe9a8; padding: 4px 12px; border-radius: 99px; font-variant-numeric: tabular-nums; font-weight: 700; border: 1px solid rgba(217,180,91,.4); }

        .stage {
          position: relative; flex: 1; z-index: 4;
          display: flex; align-items: flex-end; justify-content: space-between;
          padding: 8px 2% 2%; min-height: 300px;
        }
        .fighter { display: flex; flex-direction: column; align-items: center; position: relative; }
        .fighter.player { align-items: center; padding-left: 2%; }
        .fighter.enemy { align-items: center; padding-right: 2%; }

        .nameplate-wrap { position: relative; z-index: 6; margin-bottom: 6px; }

        .np {
          display: flex; flex-direction: column; gap: 3px;
          min-width: 132px; max-width: 220px; padding: 6px 9px 5px;
          background: rgba(6, 9, 22, .72);
          border: 1.5px solid var(--gold); border-radius: 8px;
          box-shadow: 0 0 0 1px rgba(0,0,0,.4), 0 4px 14px rgba(0,0,0,.5), 0 0 18px rgba(217,180,91,.15);
        }
        .np-compact { min-width: 112px; padding: 4px 7px 4px; }
        .np-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
        .np-name { font-size: 12.5px; font-weight: 800; color: #fff6e0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .np-meta { font-size: 9.5px; font-weight: 700; color: #cbb478; white-space: nowrap; }
        .np-hpbar { height: 8px; border-radius: 99px; background: rgba(255,255,255,.12); border: 1px solid rgba(0,0,0,.5); overflow: hidden; }
        .np-compact .np-hpbar { height: 6px; }
        .np-hpfill { height: 100%; border-radius: 99px; transition: width .55s cubic-bezier(.25,.8,.3,1); box-shadow: 0 0 8px rgba(255,255,255,.35) inset; }
        .np-hpnum { font-size: 9.5px; color: #a99d82; text-align: center; font-variant-numeric: tabular-nums; }

        .sprite-act { position: relative; }
        .sprite { width: clamp(110px, 26vw, 190px); animation: idleFloat 4.2s ease-in-out infinite; }
        .enemy-act .sprite { width: clamp(118px, 28vw, 210px); }
        .sprite svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 10px 14px rgba(0,0,0,.5)); }

        .player-act.plunge { animation: playerLunge var(--lunge) cubic-bezier(.22,.6,.25,1); }
        .enemy-act.elunge { animation: enemyLunge var(--lunge) cubic-bezier(.22,.6,.25,1); }
        .player-act.crit, .enemy-act.crit { animation: hitShake .46s linear, hitFlash .46s linear; }
        .enemy-act.defeat { animation: defeatDrop .7s ease-in forwards; filter: grayscale(1); }
        .player-act.ko { animation: defeatDrop .7s ease-in forwards; filter: grayscale(.7) brightness(.7); }

        .dmgfx {
          position: absolute; z-index: 30; pointer-events: none;
          font-weight: 900; font-size: 24px; color: #ffd166;
          text-shadow: 0 2px 0 #7a4b00, 0 0 14px rgba(255,180,0,.65);
          animation: dmgRise .85s ease-out forwards;
        }
        .dmg-enemy { right: 16%; top: 10%; }
        .dmg-player { left: 16%; top: 10%; }

        .dim-overlay { position: absolute; inset: 0; z-index: 25; pointer-events: none; background: rgba(5,6,16,.72); animation: dimIn .8s ease forwards; }

        .cmd-window {
          position: relative; z-index: 8;
          background: var(--panel); border: 2px solid var(--gold);
          border-radius: 14px; padding: 10px 12px 12px;
          box-shadow: 0 0 0 1px rgba(0,0,0,.6), 0 12px 30px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.08);
        }
        .cmd-menu { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
        .cmd-item {
          font: inherit; font-weight: 700; font-size: 12.5px; color: var(--ink);
          background: rgba(255,255,255,.06); border: 1px solid rgba(217,180,91,.5);
          border-radius: 8px; padding: 6px 11px; cursor: pointer;
          transition: background .15s, transform .1s;
        }
        .cmd-item:hover:not(:disabled) { background: rgba(217,180,91,.22); }
        .cmd-item:active:not(:disabled) { transform: translateY(1px); }
        .cmd-item:disabled { opacity: .38; cursor: not-allowed; }

        .q-panel { animation: winSlideIn .35s ease; }
        .q-pending { text-align: center; color: #a99d82; padding: 8px 0; }
        .q-meta { display: flex; gap: 8px; font-size: 10.5px; font-weight: 700; color: #cbb478; margin-bottom: 8px; flex-wrap: wrap; align-items: center; }
        .q-meta .combo { color: #ffb088; margin-left: auto; }
        .q-text { font-size: 15px; line-height: 1.45; margin-bottom: 11px; color: #f4eedf; }
        .opsi { display: flex; flex-direction: column; gap: 7px; }
        .opt {
          display: flex; align-items: center; gap: 11px; text-align: left;
          background: linear-gradient(180deg, rgba(40,46,74,.9), rgba(22,26,44,.95));
          border: 2px solid rgba(150,158,190,.4); border-radius: 12px;
          padding: 9px 12px; font: inherit; color: var(--ink);
          cursor: pointer; box-shadow: 0 2px 0 rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06);
          transition: border-color .15s, transform .1s, box-shadow .1s, background .15s, opacity .2s;
        }
        .opt:hover:not(:disabled) { border-color: var(--gold); background: linear-gradient(180deg, rgba(52,58,92,.95), rgba(30,34,58,.98)); transform: translateX(3px); box-shadow: 0 2px 0 rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08); }
        .opt:active:not(:disabled) { transform: translateY(1px); box-shadow: 0 0 0 rgba(0,0,0,.45); }
        .opt.hid { opacity: .3; text-decoration: line-through; cursor: not-allowed; }
        .opt-key {
          flex: none; width: 28px; height: 28px; border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, #f4d98e, var(--gold) 60%, #9a7b35);
          color: #231a08; font-weight: 900; font-size: 14px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: inset 0 -2px 0 rgba(0,0,0,.35), 0 1px 2px rgba(0,0,0,.4);
        }
        .opt-text { font-size: 13.5px; line-height: 1.4; }
        .q-remaining { margin-top: 9px; text-align: center; font-size: 10.5px; color: #8a7a5c; }
        .q-err { margin-top: 9px; text-align: center; font-size: 11.5px; font-weight: 700; color: #f2707a; }

        .btn { font: inherit; font-weight: 700; font-size: 13px; border-radius: 10px; padding: 7px 13px; cursor: pointer; border: 1.5px solid transparent; transition: background .15s, transform .1s; }
        .btn.ghost { background: rgba(0,0,0,.35); border-color: rgba(217,180,91,.5); color: #f0e7d2; }
        .btn.ghost:hover { background: rgba(217,180,91,.18); }

        /* —HUD kombo & drama bos (CSS murni, ringan)— */
        .hud-combo {
          margin-bottom: 6px; padding: 3px 11px;
          font-size: 10.5px; font-weight: 800; letter-spacing: .6px;
          color: #ffd166; background: rgba(20,14,4,.78);
          border: 1px solid rgba(217,180,91,.65); border-radius: 99px;
          text-shadow: 0 0 8px rgba(255,209,102,.9);
          box-shadow: 0 0 12px rgba(255,180,0,.35);
          animation: combPop .35s cubic-bezier(.2,1.4,.4,1);
        }
        .bossintro {
          position: absolute; z-index: 40; inset: 0;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 8px; pointer-events: none;
          background: radial-gradient(80% 60% at 50% 45%, rgba(0,0,0,.35), rgba(0,0,0,0) 70%);
          animation: introFade 1.8s ease forwards;
        }
        .bossintro-word {
          font-size: clamp(40px, 10vw, 84px); font-weight: 900; letter-spacing: 8px;
          color: #ffe9a8; text-shadow: 0 0 22px rgba(255,200,80,.7), 0 4px 0 #7a4b00;
          animation: wordZoom .7s cubic-bezier(.2,1.3,.4,1);
        }
        .bossintro-name {
          font-size: 16px; font-weight: 700; color: #fff;
          background: rgba(0,0,0,.55); padding: 6px 18px; border-radius: 99px;
          border: 1px solid rgba(217,180,91,.6);
        }
        .phaseban {
          position: absolute; z-index: 40; top: 22%; left: 50%;
          transform: translateX(-50%);
          font-size: 30px; font-weight: 900; letter-spacing: 4px; color: #fff;
          background: linear-gradient(90deg, transparent, rgba(120,20,40,.85), transparent);
          padding: 8px 26px; border-radius: 10px;
          border-top: 1px solid rgba(255,255,255,.25); border-bottom: 1px solid rgba(255,255,255,.25);
          text-shadow: 0 0 16px rgba(255,80,60,.7); pointer-events: none;
          animation: phaseIn 1.4s ease forwards;
        }
        .endscreen {
          position: absolute; z-index: 45; inset: 0;
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
          animation: endIn .5s ease both;
        }
        .endscreen-title {
          font-size: clamp(36px, 9vw, 72px); font-weight: 900; letter-spacing: 4px;
          color: #fff; text-shadow: 0 4px 0 rgba(0,0,0,.6), 0 0 30px rgba(255,255,255,.3);
        }
        .endscreen-victory { background: radial-gradient(80% 70% at 50% 45%, rgba(30,80,30,.85), rgba(5,10,5,.82)); }
        .endscreen-victory .endscreen-title { color: #9fe0a6; text-shadow: 0 0 24px rgba(120,220,140,.8); }
        .endscreen-defeat { background: radial-gradient(80% 70% at 50% 45%, rgba(90,20,20,.88), rgba(16,6,6,.85)); }
        .endscreen-defeat .endscreen-title { color: #ff9c94; }
        .endscreen-sub { font-size: 15px; font-weight: 700; color: rgba(255,255,255,.85); }

        /* segmen bar HP bos */
        .np-hpbar { position: relative; }
        .np-segs { position: absolute; inset: 0; pointer-events: none; }
        .np-seg { position: absolute; top: 0; bottom: 0; width: 2px; background: rgba(0,0,0,.55); box-shadow: 0 0 0 1px rgba(255,255,255,.18); }
        .np-hpbar.np-segbreak { animation: segBreak .5s ease; }

        @keyframes combPop { 0% { transform: scale(.6); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes wordZoom { 0% { transform: scale(2.2); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes introFade { 0%,70% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes phaseIn { 0% { opacity: 0; transform: translateX(-50%) scaleY(.2); } 30% { opacity: 1; transform: translateX(-50%) scaleY(1); } 100% { opacity: 0; transform: translateX(-50%) translateY(-20px); } }
        @keyframes endIn { from { opacity: 0; transform: scale(1.15); } to { opacity: 1; transform: scale(1); } }
        @keyframes segBreak { 0% { box-shadow: 0 0 0 2px rgba(255,209,102,0), 0 0 0 rgba(255,209,102,0); } 40% { box-shadow: 0 0 0 3px rgba(255,209,102,.8), 0 0 18px rgba(255,209,102,.6); } 100% { box-shadow: 0 0 0 0 rgba(255,209,102,0), 0 0 0 rgba(255,209,102,0); } }

        @keyframes idleFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes playerLunge { 0% { transform: translate(0,0); } 38% { transform: translate(44px,-12px); } 100% { transform: translate(0,0); } }
        @keyframes enemyLunge { 0% { transform: translate(0,0); } 38% { transform: translate(-44px,-10px); } 100% { transform: translate(0,0); } }
        @keyframes hitShake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(4px); } }
        @keyframes hitFlash { 0%,100% { filter: none; } 30% { filter: brightness(1.7) sepia(1) hue-rotate(-50deg) saturate(5); } 60% { filter: brightness(1.25); } }
        @keyframes dmgRise { 0% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; transform: translate(-50%, -58px); } }
        @keyframes defeatDrop { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(70px); } }
        @keyframes dimIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes winSlideIn { 0% { opacity: 0; transform: translateY(26px); } 100% { opacity: 1; transform: translateY(0); } }

        @media (max-width: 430px) {
          .arena-scene { padding: 8px 8px 10px; }
          .stage { min-height: 240px; }
          .sprite { width: clamp(96px, 26vw, 132px); }
          .enemy-act .sprite { width: clamp(104px, 28vw, 144px); }
          .np { min-width: 104px; padding: 4px 6px 4px; }
          .np-name { font-size: 11px; }
          .np-meta { font-size: 8.5px; }
          .np-hpnum { font-size: 8.5px; }
          .q-text { font-size: 13.5px; }
          .opt { padding: 7px 9px; }
          .opt-text { font-size: 12.5px; }
          .cmd-item { font-size: 11.5px; padding: 5px 9px; }
          .mode-title { font-size: 14.5px; }
        }

        @media (min-width: 1024px) {
          .stage { padding: 8px 6% 3%; }
          .sprite { width: clamp(160px, 22vw, 280px); }
          .enemy-act .sprite { width: clamp(170px, 24vw, 300px); }
          .cmd-window { max-width: 780px; width: 100%; margin: 0 auto; }
          .q-text { font-size: 16.5px; }
          .opt-text { font-size: 14.5px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sprite, .sprite-act, .q-panel, .dmgfx, .dim-overlay, .hud-combo, .bossintro, .bossintro-word, .phaseban, .endscreen, .np-hpbar.np-segbreak { animation: none !important; }
          .np-hpfill { transition: none !important; }
        }
      `}</style>
    </div>
  );
}
