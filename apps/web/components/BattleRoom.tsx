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
import Battle3D, { type ArenaId, type BattleFx } from "./Battle3D";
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

const ADVANCE_MS = 1450; // durasi animasi turn 3D (spec 1.25–1.5s)
const RESULT_KEY = "misinip_result_pending";

const SKILL_LABEL: Record<keyof SkillCounts, string> = {
  petunjuk: "Petunjuk",
  perisai: "Perisai",
  elixir: "Elixir",
};
const SKILL_ICON: Record<keyof SkillCounts, string> = {
  petunjuk: "💡",
  perisai: "🛡️",
  elixir: "🧪",
};
// Aksen per opsi jawaban (gaya splash: tinta/teal/crimson/emas).
const RIBBON_ACCENT = [
  "#e8e2d8", // tinta
  "#3dd6c8", // teal
  "#e84b5a", // crimson
  "#e0b455", // emas
  "#a88fe0", // violet
];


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
  // — UX v2 state —
  const [entered, setEntered] = useState(false); // animasi masuk karakter
  const [chosenKey, setChosenKey] = useState<string | null>(null); // opsi terpilih (glow)
  const [fireKey, setFireKey] = useState<string | null>(null); // opsi "menembak"
  const [proj, setProj] = useState(false); // proyektil pena bercahaya
  const [critSlash, setCritSlash] = useState(false); // tebasan kritikal
  const [screenShake, setScreenShake] = useState(false); // getar layar kritikal
  const [arena, setArena] = useState<ArenaId>("candi");
  const [battleFx, setBattleFx] = useState<BattleFx>(null);

  const finishedRef = useRef(false);
  const questionsRef = useRef(questions);
  const prevPhaseRef = useRef(initialSubtes);
  const advanceTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);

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

  // Kalimat misi (pita merah persisten).
  const missionText = isBoss
    ? `MISI: Kalahkan Penjaga Gerbang ${enemySubtes}`
    : `MISI: Kalahkan ${enemyName}`;

  function commitResult(ans: Answer[]) {
    if (endTimerRef.current) {
      window.clearTimeout(endTimerRef.current);
      endTimerRef.current = null;
    }
    const result = buildResult(mode, questionsRef.current, ans, tryoutId, track);
    try {
      sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
    } catch {
      /* abaikan */
    }
    router.push("/results");
  }

  function advance() {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setIdx((i) => i + 1);
    setHidden([]);
    setHintUsed(false);
    setFlash(null);
    setAttackAnim(null);
    setDmgFx(null);
    setEnemyDefeated(false);
    setProj(false);
    setCritSlash(false);
    setScreenShake(false);
    setChosenKey(null);
    setFireKey(null);
  }

  // Lompati animasi peristiwa dengan klik.
  function maybeSkip() {
    if (advanceTimerRef.current) advance();
  }

  function finish(ans: Answer[]) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (!isPlain) {
      // Layar menang/kalah beranimasi dulu sebelum pindah ke hasil (bisa dilompati klik).
      const won = playerHp > 0;
      setEndScreen(won ? "victory" : "defeat");
      sound.jingle(won ? "victory" : "defeat");
      endTimerRef.current = window.setTimeout(() => commitResult(ans), 1600);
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

  // Animasi masuk karakter (dilewati saat reduced motion / mode polos).
  useEffect(() => {
    if (isPlain) {
      setEntered(true);
      return;
    }
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setEntered(true);
      return;
    }
    const t = window.setTimeout(() => setEntered(true), 140);
    return () => window.clearTimeout(t);
  }, [isPlain]);

  // Auto-tutup banner intro bos (klik juga menutup lebih cepat).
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

  // Deteksi ganti subtes (fase) di mode bos → banner fase + pergeseran cahaya.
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

  // Mode Ujian Polos — tampilan bersih, engine/penilaian identik. Tanpa animasi.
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

    sound.sfx("select");
    setChosenKey(chosen);
    setFireKey(chosen);

    if (correct) {
      // adegan/animasi hanya di mode battle; engine & penilaian identik.
      const newCombo = combo + 1;
      setCombo(newCombo);
      sound.sfx(newCombo >= 3 ? "crit" : "hit");
      const dmg =
        current.subtes === "TKP" ? tkpDamage(score) : damageToEnemy(current.hp, newCombo);
      const crit = newCombo >= 3;
      setBattleFx({
        id: Date.now(),
        kind: enemyHp - dmg <= 0 ? "win" : "correct",
        damage: dmg,
        combo: newCombo,
      });
      setAttackAnim("player");
      setProj(true);
      // proyektil/tumbukan muncul segera setelah maju.
      window.setTimeout(() => {
        setFlash("enemy");
        if (crit) {
          setCritSlash(true);
          setScreenShake(true);
        }
        applyEnemyDamage(dmg);
        if (dmg > 0) setDmgFx({ id: Date.now(), target: "enemy", value: dmg });
      }, 280);
    } else {
      setCombo(0);
      const incoming = counterAttackDamage(current.hp, current.subtes, false, score);
      setBattleFx({ id: Date.now(), kind: "wrong", damage: shield ? 0 : incoming, combo: 0 });
      setAttackAnim("enemy");
      sound.sfx("counter");
      // serangan balik: bos menyerang → karakter terhuyung mundur.
      window.setTimeout(() => {
        setFlash("player");
        handleIncoming(incoming);
        if (!shield && incoming > 0) {
          sound.sfx("hurt");
          setDmgFx({ id: Date.now(), target: "player", value: incoming });
        }
      }, 240);
    }

    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = window.setTimeout(advance, ADVANCE_MS);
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
  const hpPct = Math.max(0, Math.round((playerHp / PLAYER_HP) * 100));
  const focusPct = Math.min(100, combo * 22);

  const skillButtons: { key: keyof SkillCounts; label: string; icon: string; onClick: () => void; disabled: boolean }[] = [
    { key: "petunjuk", label: SKILL_LABEL.petunjuk, icon: SKILL_ICON.petunjuk, onClick: usePetunjuk, disabled: skills.petunjuk <= 0 || hintUsed },
    { key: "perisai", label: SKILL_LABEL.perisai, icon: SKILL_ICON.perisai, onClick: usePerisai, disabled: skills.perisai <= 0 || shield },
    { key: "elixir", label: SKILL_LABEL.elixir, icon: SKILL_ICON.elixir, onClick: useElixir, disabled: skills.elixir <= 0 || playerHp >= PLAYER_HP },
  ];

  return (
    <div className="arena battle-ux">
      <div
        className={`arena-scene ${screenShake ? "scene-shake" : ""}`}
        onClick={maybeSkip}
      >
        {/* kepala spec Peta Nusantara */}
        <div className="b3d-head">
          <span className="b3d-badge">Battle 3D Turn-Based · 1 Soal = 1 Giliran</span>
          <h1 className="b3d-title">Pintu Battle: Penjaga Gerbang SKD</h1>
          <p className="b3d-lead">
            Arena 3D sungguhan — jawab soal untuk menyerang. Jawaban benar membuat
            petualangmu menebas bos dan menaikkan kombo; jawaban salah membuat bos
            menyerang balik. Try out nanti adalah bos multi-fase yang jauh lebih
            besar. Di arah Peta Nusantara, arenanya bisa kamu ganti-ganti di bawah ini.
          </p>
        </div>

        <div className="b3d-arenas" role="group" aria-label="Variasi arena">
          <span className="b3d-arenas-label">VARIASI ARENA · PETA NUSANTARA</span>
          {(
            [
              ["candi", "Gerbang Candi", "#c2502e"],
              ["pelabuhan", "Pelabuhan Rempah", "#17776a"],
              ["pegunungan", "Pegunungan Teal", "#2c6e5f"],
            ] as [ArenaId, string, string][]
          ).map(([id, label, sw]) => (
            <button
              key={id}
              type="button"
              className={`b3d-arena-pill ${arena === id ? "active" : ""}`}
              aria-pressed={arena === id}
              onClick={(e) => { e.stopPropagation(); setArena(id); }}
            >
              <i style={{ background: sw }} /> {label}
            </button>
          ))}
        </div>

        <div className="b3d-nara">
          <img src="/art/kak-nara.jpg" alt="Potret Kak Nara" width="38" height="38" loading="lazy" />
          <p>
            Kak Nara:{" "}
            {battleFx?.kind === "win"
              ? "BOS TUMBANG! Gerbang SKD terbuka — +120 XP untukmu. Stempelmu tercap di profil!"
              : battleFx?.kind === "correct"
                ? `Tebasanmu kena! Kombo ×${battleFx.combo} — jaga ritmenya, seranganmu makin dahsyat!`
                : battleFx?.kind === "wrong"
                  ? "Aduh, serangan balik! Kombo terputus, tapi petualangan belum selesai — tetap semangat!"
                  : arena === "pelabuhan"
                    ? "Arena Pelabuhan Rempah, angin laut menemanimu. Jawab benar untuk menyerang Penjaga Gerbang!"
                    : arena === "pegunungan"
                      ? "Arena Pegunungan Teal, udara sejuk di ketinggian. Jawab benar untuk menyerang Penjaga Gerbang!"
                      : "Arena Gerbang Candi, di kaki Pegunungan Logika. Jawab benar untuk menyerang Penjaga Gerbang — jaga kombomu, seranganmu makin dahsyat!"}
          </p>
        </div>

        {/* header: pita misi + chip timer */}
        <div className="topbar">
          <div className="mission-ribbon">{missionText}</div>
          <div className="top-actions">
            {isBoss ? (
              <div className="timer-chip">⏱ {mm}:{ss}</div>
            ) : (
              <button className="btn ghost" onClick={flee}>
                Kabur
              </button>
            )}
          </div>
        </div>

        {/* panggung 3D */}
        <div className="stage">
          <Battle3D
            arena={arena}
            fx={battleFx}
            combo={combo}
            playerHp={playerHp}
            playerMax={PLAYER_HP}
            enemyHp={enemyHp}
            enemyMax={enemyMaxHp}
            playerLevel={playerLevel}
            bossName={isBoss ? enemyName : "Penjaga Gerbang SKD"}
          />
          {phaseBanner && <div className="bg-shift" key={phaseBanner} />}
        </div>

        {playerKO && <div className="dim-overlay" />}

        {bossIntro && (
          <div className="bossintro" onClick={() => setBossIntro(false)}>
            <span className="bossintro-word">BOS</span>
            <b className="bossintro-name">{enemyName}</b>
          </div>
        )}

        {phaseBanner && <div className="phaseban" key={phaseBanner}>{phaseBanner}</div>}

        {/* jendela dialog berornamen emas + menu jawaban diagonal */}
        <div className="cmd-window">
          <div className="skills-bar">
            {skillButtons.map((s) => (
              <button
                key={s.key}
                className={`skill-btn ${s.key}`}
                onClick={s.onClick}
                disabled={s.disabled}
              >
                <span className="skill-icon">{s.icon}</span>
                <span className="skill-count">{skills[s.key]}</span>
                <span className="skill-label">{s.label}</span>
              </button>
            ))}
          </div>

          {!current ? (
            <div className="q-pending">Menyusun hasil…</div>
          ) : (
            <div className="q-panel" key={idx}>
              <div className="q-meta">
                <span className="q-label">SOAL {idx + 1} DARI {questions.length}</span>
                <span className="q-subtes">{enemySubtes} · {current.kesulitan} · seranganmu: jawaban yang benar</span>
              </div>
              <div className="q-text">{current.pertanyaan}</div>
              <div className="opsi-diagonal">
                {current.opsi.map((o, i) => {
                  const hid = hidden.includes(o.kunci);
                  const busyNow = checking === o.kunci;
                  const accent = RIBBON_ACCENT[i % RIBBON_ACCENT.length];
                  const chosen = chosenKey === o.kunci;
                  const firing = fireKey === o.kunci;
                  return (
                    <button
                      key={o.kunci}
                      className={`opt-ribbon ${hid ? "hid" : ""} ${chosen ? "chosen" : ""} ${firing ? "fire" : ""}`}
                      style={{ ["--accent" as string]: accent }}
                      disabled={hid || checking !== null}
                      onClick={() => answer(o.kunci)}
                    >
                      <span className="opt-letter">{o.kunci}</span>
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
          <div className={`endscreen endscreen-${endScreen}`} onClick={() => commitResult(answered)}>
            <div className="endscreen-title">
              {endScreen === "victory" ? "MENANG" : "KALAH"}
            </div>
            <div className="endscreen-sub">
              {endScreen === "victory" ? "Musuh tumbang!" : "Pejuang gugur…"}
            </div>
            <div className="endscreen-hint">klik untuk lanjut</div>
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
          --crimson: #e84b5a;
        }
        .arena {
          min-height: 100dvh;
          font-family: var(--font-body);
          color: var(--ink);
          background-color: var(--bg);
          background-image: var(--paper-dots), var(--paper-fiber-0), var(--paper-fiber-90);
          background-size: 22px 22px, auto, auto;
        }
        .b3d-head { max-width: var(--container); margin: 6px auto 10px; width: 100%; }
        .b3d-badge { display: inline-block; background: var(--c); color: var(--on-c);
          font-weight: 900; font-size: .72rem; letter-spacing: .4px; text-transform: uppercase;
          padding: 5px 14px; border-radius: var(--pill); transform: rotate(-1deg); }
        .b3d-title { font-family: var(--font-display); font-weight: 700; line-height: 1.05;
          font-size: clamp(1.7rem, 5vw, 2.6rem); margin: 10px 0 6px; color: #33241a; }
        .b3d-lead { margin: 0; color: #7a5f49; font-size: .98rem; max-width: 720px; }
        .b3d-arenas { max-width: var(--container); margin: 0 auto 10px; width: 100%;
          display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
        .b3d-arenas-label { font-size: .68rem; font-weight: 900; letter-spacing: 1px; color: var(--muted); }
        .b3d-arena-pill { font: inherit; font-weight: 800; font-size: .85rem; cursor: pointer;
          display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px;
          border-radius: var(--pill); border: 1.5px solid var(--line);
          background: #fff8e9; color: #33241a; }
        .b3d-arena-pill i { width: 14px; height: 14px; border-radius: 50%; display: inline-block;
          border: 1.5px solid rgba(51,36,26,.25); }
        .b3d-arena-pill.active { background: var(--b); color: #fff8e9; border-color: var(--b); }
        .b3d-nara { max-width: var(--container); margin: 0 auto 12px; width: 100%;
          display: flex; gap: 10px; align-items: center; background: #fff8e9;
          border: 1.5px dashed var(--line); border-radius: var(--radius); padding: 10px 14px;
          box-sizing: border-box; }
        .b3d-nara img { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; flex: none;
          border: 2px solid var(--c); }
        .b3d-nara p { margin: 0; font-size: .92rem; color: #33241a; }
        .topbar, .stage, .cmd-window { max-width: var(--container); margin-left: auto; margin-right: auto; width: 100%; }
        .cmd-window { margin-top: -58px; position: relative; z-index: 7; }
        @media (max-width: 640px) { .cmd-window { margin-top: -46px; } }
        .arena-empty {
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(#F5E6C8, #EAE0C8); color: #6b5a3a;
        }
        .arena-scene {
          position: relative; min-height: 100dvh;
          display: flex; flex-direction: column;
          padding: 8px 10px 10px; box-sizing: border-box; overflow: hidden;
        }
        .scene-shake { animation: screenShake .45s linear; }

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
        .bg-shift {
          position: absolute; inset: 0; z-index: 2; pointer-events: none;
          background: radial-gradient(120% 120% at 50% 40%, rgba(255,209,102,.18), transparent 60%);
          animation: phaseGlow 1.4s ease;
        }
        .vignette { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(120% 120% at 50% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,.42) 100%); }

        /* partikel melayang (CSS murah, GPU) */
        .particles { position: absolute; inset: 0; z-index: 2; pointer-events: none; overflow: hidden; }
        .pt { position: absolute; bottom: -12px; width: 6px; height: 6px; border-radius: 50%; opacity: 0; animation: ptFloat linear infinite; }
        @keyframes ptFloat {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          12% { opacity: .7; }
          100% { transform: translateY(-105vh) translateX(40px); opacity: 0; }
        }

        /* pita misi merah + chip timer */
        .topbar { position: relative; z-index: 6; display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
        .mission-ribbon {
          flex: 1; min-width: 0;
          background: linear-gradient(90deg, #8f1f2e, #c22b3c 55%, #8f1f2e);
          border: 1px solid rgba(255,209,102,.55);
          color: #ffe9a8; font-weight: 900; font-size: 13px; letter-spacing: .5px;
          padding: 7px 18px; text-align: center;
          clip-path: polygon(12px 0, 100% 0, calc(100% - 12px) 100%, 0 100%);
          text-shadow: 0 1px 2px rgba(0,0,0,.6);
          box-shadow: 0 2px 10px rgba(0,0,0,.4);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .top-actions { flex: none; }
        .timer-chip {
          background: rgba(0,0,0,.5); color: #ffe9a8; padding: 5px 12px; border-radius: 99px;
          font-variant-numeric: tabular-nums; font-weight: 800; font-size: 12.5px;
          border: 1px solid rgba(217,180,91,.45); box-shadow: 0 0 12px rgba(217,180,91,.25);
        }

        .stage {
          position: relative; z-index: 4;
        }

        /* — BOS / musuh — */
        .fighter.enemy {
          position: absolute; right: 2%; bottom: 4%;
          display: flex; flex-direction: column; align-items: center;
          width: clamp(120px, 24vw, 230px);
        }
        .boss-core {
          position: absolute; top: 8%; left: 50%; width: 170px; height: 170px;
          transform: translateX(-50%); border-radius: 50%;
          background: radial-gradient(circle, rgba(255,209,102,.5), rgba(255,209,102,0) 70%);
          filter: blur(3px); pointer-events: none;
          animation: corePulse 3s ease-in-out infinite;
        }
        .enemy-move { position: relative; }
        .sprite { width: clamp(118px, 24vw, 210px); }
        .sprite.breathe { animation: breatheBig 5s ease-in-out infinite; }
        .sprite svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 10px 14px rgba(0,0,0,.5)); }
        .enemy-move.elunge { animation: enemyLunge var(--lunge) cubic-bezier(.22,.6,.25,1); }
        .sprite.crit { animation: hitShake .46s linear, hitFlash .46s linear; }
        .enemy-move.defeat .sprite { animation: none; filter: grayscale(1); }
        .enemy-move.defeat { animation: defeatDrop .7s ease-in forwards; }
        .slash {
          position: absolute; z-index: 9; right: 4%; top: 26%;
          width: 220px; height: 42px; pointer-events: none;
          background: linear-gradient(90deg, transparent, #fff7d6 30%, #ffe9a8 50%, transparent);
          box-shadow: 0 0 20px rgba(255,220,120,.8);
          transform-origin: left center;
          animation: slashSwing .5s ease-out;
        }

        /* — KARAKTER/hero menonjol — */
        .hero-standee {
          position: absolute; left: 3%; bottom: 26%; z-index: 5;
          width: clamp(150px, 22vw, 300px);
          opacity: 0; pointer-events: none;
        }
        .hero-standee.in { animation: heroIn .5s cubic-bezier(.18,.9,.3,1) forwards; }
        .hero-standee .sprite { width: 100%; }
        .hero-standee .sprite svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 16px 20px rgba(0,0,0,.55)); }
        .hero-standee.lunge { animation: heroLunge .5s cubic-bezier(.22,.6,.25,1); }
        .hero-standee.stagger { animation: heroStagger .55s ease; }
        .hero-flash { position: relative; }
        .hero-flash.hit { animation: hitShake .46s linear, hitFlash .46s linear; }
        .hero-flash.ko { animation: defeatDrop .7s ease-in forwards; filter: grayscale(.7) brightness(.7); }
        .hero-flash.ko .sprite svg { filter: grayscale(.7) brightness(.7); }

        /* — HUD party — */
        .party-hud {
          position: absolute; left: 3%; top: 8%; z-index: 6;
          display: flex; align-items: center; gap: 8px;
          background: rgba(6,9,22,.72); border: 1.5px solid var(--gold);
          border-radius: 12px; padding: 7px 10px;
          box-shadow: 0 0 0 1px rgba(0,0,0,.4), 0 4px 14px rgba(0,0,0,.5);
          max-width: 240px;
        }
        .party-medal {
          flex: none; width: 44px; height: 44px; border-radius: 50%;
          border: 2px solid var(--gold); overflow: hidden;
          background: radial-gradient(circle at 35% 30%, #f4d98e, var(--gold) 60%, #9a7b35);
          display: flex; align-items: center; justify-content: center;
        }
        .party-medal svg { width: 100%; height: 100%; }
        .party-info { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .party-line { font-size: 11px; font-weight: 800; color: #fff6e0; white-space: nowrap; }
        .party-lv { color: #cbb478; }
        .mini-bar { height: 7px; border-radius: 99px; background: rgba(255,255,255,.12); border: 1px solid rgba(0,0,0,.5); overflow: hidden; }
        .mini-fill { height: 100%; border-radius: 99px; transition: width .5s cubic-bezier(.25,.8,.3,1); }
        .party-focusbar { box-shadow: 0 0 6px rgba(255,209,102,.55); }
        .mini-caption { font-size: 8px; color: #a99d82; letter-spacing: .4px; }
        .hud-combo {
          flex: none; padding: 3px 10px; font-size: 11px; font-weight: 900;
          letter-spacing: .6px; color: #ffd166; background: rgba(20,14,4,.78);
          border: 1px solid rgba(217,180,91,.65); border-radius: 99px;
          text-shadow: 0 0 8px rgba(255,209,102,.9);
          box-shadow: 0 0 12px rgba(255,180,0,.35);
          animation: combPop .35s cubic-bezier(.2,1.4,.4,1);
        }

        /* proyektil pena */
        .projectile {
          position: absolute; z-index: 12; left: 15%; top: 44%;
          width: 18px; height: 18px; border-radius: 50%; pointer-events: none;
          background: radial-gradient(circle, #fff8d0, #ffd166 60%, transparent);
          box-shadow: 0 0 18px 4px rgba(255,209,102,.8);
          animation: projFly .45s ease-out forwards;
        }

        .dmgfx {
          position: absolute; z-index: 30; pointer-events: none;
          font-weight: 900; font-size: 24px; color: #ffd166;
          text-shadow: 0 2px 0 #7a4b00, 0 0 14px rgba(255,180,0,.65);
          animation: dmgRise .85s ease-out forwards;
        }
        .dmg-enemy { right: 14%; top: 8%; }
        .dmg-player { left: 16%; top: 12%; }

        .dim-overlay { position: absolute; inset: 0; z-index: 25; pointer-events: none; background: rgba(5,6,16,.72); animation: dimIn .8s ease forwards; }

        /* — jendela dialog + skill + menu jawaban — */
        .cmd-window {
          position: relative; z-index: 8;
          background: var(--panel); border: 2px solid var(--gold);
          border-radius: 14px; padding: 9px 12px 12px;
          box-shadow: 0 0 0 1px rgba(0,0,0,.6), 0 12px 30px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.08);
        }
        .cmd-window::before, .cmd-window::after {
          content: ""; position: absolute; width: 16px; height: 16px; pointer-events: none;
        }
        .cmd-window::before {
          top: -3px; left: -3px; border-top: 3px solid var(--gold); border-left: 3px solid var(--gold);
          border-top-left-radius: 14px;
        }
        .cmd-window::after {
          bottom: -3px; right: -3px; border-bottom: 3px solid var(--gold); border-right: 3px solid var(--gold);
          border-bottom-right-radius: 14px;
        }

        .skills-bar { display: flex; gap: 12px; justify-content: center; margin-bottom: 10px; }
        .skill-btn {
          position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
          width: 58px; height: 58px; border-radius: 50%;
          font: inherit; color: var(--ink); cursor: pointer;
          background: radial-gradient(circle at 35% 30%, #3a3f5c, #1a1e35 70%);
          border: 2px solid rgba(217,180,91,.6);
          box-shadow: 0 3px 0 rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.12);
          transition: transform .1s, border-color .15s, box-shadow .1s;
        }
        .skill-btn .skill-icon { font-size: 20px; line-height: 1; }
        .skill-count {
          position: absolute; top: -6px; right: -6px;
          min-width: 18px; height: 18px; border-radius: 99px;
          background: var(--crimson); color: #fff; font-size: 10px; font-weight: 900;
          display: flex; align-items: center; justify-content: center;
          border: 1px solid rgba(255,255,255,.35); box-shadow: 0 0 8px rgba(232,75,90,.7);
        }
        .skill-label { font-size: 9px; font-weight: 800; letter-spacing: .3px; color: #cbb478; margin-top: 2px; }
        .skill-btn:hover:not(:disabled) { border-color: var(--gold); transform: translateY(-2px); }
        .skill-btn:active:not(:disabled) { transform: translateY(1px); box-shadow: 0 1px 0 rgba(0,0,0,.5); }
        .skill-btn:disabled { opacity: .4; cursor: not-allowed; }
        .skill-btn.perisai.shield-on { border-color: #6fd9c8; box-shadow: 0 0 14px rgba(111,217,200,.6); }

        .q-panel { animation: winSlideIn .35s ease; }
        .q-pending { text-align: center; color: #a99d82; padding: 8px 0; }
        .q-meta { display: flex; gap: 8px; font-size: 10.5px; font-weight: 700; margin-bottom: 8px; flex-wrap: wrap; align-items: center; }
        .q-label {
          background: rgba(217,180,91,.14); color: #ffe9a8;
          border: 1px solid rgba(217,180,91,.45); border-radius: 99px;
          padding: 3px 10px; font-size: 10px; letter-spacing: .6px;
        }
        .q-subtes { color: #cbb478; }
        .q-text { font-size: 15px; line-height: 1.45; margin-bottom: 11px; color: #f4eedf; }

        .opsi-diagonal { display: flex; flex-direction: column; gap: 8px; }
        .opt-ribbon {
          position: relative; display: flex; align-items: center; gap: 12px; text-align: left;
          font: inherit; color: var(--ink); cursor: pointer;
          background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 26%, rgba(20,24,42,.92)), rgba(16,20,38,.92) 70%);
          border: 1.5px solid var(--accent);
          border-left: 6px solid var(--accent);
          border-radius: 4px 12px 12px 4px;
          padding: 9px 13px;
          transform: skewX(-7deg);
          box-shadow: 0 2px 0 rgba(0,0,0,.45);
          transition: border-color .12s, transform .12s, box-shadow .12s;
        }
        .opt-ribbon .opt-letter {
          flex: none; transform: skewX(7deg);
          font-size: 24px; font-weight: 900; line-height: 1;
          color: var(--accent); text-shadow: 0 2px 0 rgba(0,0,0,.5);
        }
        .opt-ribbon .opt-text { transform: skewX(7deg); font-size: 13.5px; line-height: 1.4; }
        .opt-ribbon:hover:not(:disabled) {
          transform: skewX(-7deg) translateX(4px);
          box-shadow: 0 2px 0 rgba(0,0,0,.45), 0 0 14px color-mix(in srgb, var(--accent) 40%, transparent);
        }
        .opt-ribbon:active:not(:disabled) { transform: skewX(-7deg) translateY(1px); }
        .opt-ribbon.hid { opacity: .3; text-decoration: line-through; cursor: not-allowed; }
        .opt-ribbon.chosen {
          border-color: var(--crimson);
          background: linear-gradient(90deg, color-mix(in srgb, var(--crimson) 36%, rgba(30,18,14,.94)), rgba(24,14,10,.94) 70%);
          box-shadow: 0 0 18px rgba(232,75,90,.55), 0 0 26px rgba(217,180,91,.35);
          animation: chosenGlow .5s ease;
        }
        .opt-ribbon.fire { animation: ribbonFire .5s ease-out forwards; }

        .q-remaining { margin-top: 9px; text-align: center; font-size: 10.5px; color: #8a7a5c; }
        .q-err { margin-top: 9px; text-align: center; font-size: 11.5px; font-weight: 700; color: #f2707a; }

        .btn { font: inherit; font-weight: 700; font-size: 13px; border-radius: 10px; padding: 7px 13px; cursor: pointer; border: 1.5px solid transparent; transition: background .15s, transform .1s; }
        .btn.ghost { background: rgba(0,0,0,.35); border-color: rgba(217,180,91,.5); color: #f0e7d2; }
        .btn.ghost:hover { background: rgba(217,180,91,.18); }

        .bossintro {
          position: absolute; z-index: 40; inset: 0;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 8px; cursor: pointer;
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
          animation: endIn .5s ease both; cursor: pointer;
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
        .endscreen-hint { font-size: 11px; color: rgba(255,255,255,.55); }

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

        @keyframes breatheBig { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-6px) scale(1.02); } }
        @keyframes corePulse { 0%,100% { transform: translateX(-50%) scale(.85); opacity: .55; } 50% { transform: translateX(-50%) scale(1.15); opacity: .95; } }
        @keyframes heroIn { from { opacity: 0; transform: translateX(-40px) scale(.9); } to { opacity: 1; transform: translateX(0) scale(1); } }
        @keyframes heroLunge { 0% { transform: translate(0,0); } 40% { transform: translate(34px,-10px); } 100% { transform: translate(0,0); } }
        @keyframes heroStagger { 0% { transform: translate(0,0) rotate(0); } 30% { transform: translate(-26px,6px) rotate(-4deg); } 60% { transform: translate(-8px,2px) rotate(2deg); } 100% { transform: translate(0,0); } }
        @keyframes screenShake { 0%,100% { transform: translate(0,0); } 20% { transform: translate(-7px,2px); } 40% { transform: translate(6px,-2px); } 60% { transform: translate(-4px,1px); } 80% { transform: translate(3px,0); } }
        @keyframes projFly { 0% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(calc(42vw), -8px) scale(.5); opacity: 0; } }
        @keyframes slashSwing { 0% { opacity: 0; transform: rotate(-30deg) scale(.3); } 35% { opacity: 1; transform: rotate(0) scale(1); } 100% { opacity: 0; transform: rotate(12deg) scale(1.2); } }
        @keyframes phaseGlow { 0% { opacity: 0; } 25% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes chosenGlow { 0% { transform: skewX(-7deg) scale(1); } 40% { transform: skewX(-7deg) scale(1.04); } 100% { transform: skewX(-7deg) scale(1); } }
        @keyframes ribbonFire { 0% { transform: skewX(-7deg) translateX(0); opacity: 1; } 100% { transform: skewX(-7deg) translateX(60px); opacity: 0; } }
        @keyframes idleFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes playerLunge { 0% { transform: translate(0,0); } 38% { transform: translate(44px,-12px); } 100% { transform: translate(0,0); } }
        @keyframes enemyLunge { 0% { transform: translate(0,0); } 38% { transform: translate(-44px,-10px); } 100% { transform: translate(0,0); } }
        @keyframes hitShake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(4px); } }
        @keyframes hitFlash { 0%,100% { filter: none; } 30% { filter: brightness(1.7) sepia(1) hue-rotate(-50deg) saturate(5); } 60% { filter: brightness(1.25); } }
        @keyframes dmgRise { 0% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; transform: translate(-50%, -58px); } }
        @keyframes defeatDrop { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(70px); } }
        @keyframes dimIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes winSlideIn { 0% { opacity: 0; transform: translateY(26px); } 100% { opacity: 1; transform: translateY(0); } }

        @media (max-width: 520px) {
          .arena-scene { padding: 6px 6px 8px; }
          .stage { min-height: 240px; }
          .mission-ribbon { font-size: 11px; padding: 6px 12px; }
          .hero-standee { left: 2%; bottom: 22%; width: clamp(118px, 30vw, 150px); }
          .party-hud { left: 2%; top: 6%; padding: 5px 8px; gap: 6px; max-width: 205px; }
          .party-medal { width: 36px; height: 36px; }
          .party-line { font-size: 10px; }
          .fighter.enemy { right: 1%; bottom: 3%; width: clamp(96px, 26vw, 140px); }
          .sprite { width: clamp(96px, 26vw, 132px); }
          .boss-core { width: 88px; height: 88px; }
          .cmd-window { padding: 7px 8px 10px; }
          .skills-bar { gap: 10px; }
          .skill-btn { width: 50px; height: 50px; }
          .skill-icon { font-size: 18px; }
          .q-text { font-size: 13.5px; }
          .opt-ribbon { padding: 7px 10px; gap: 9px; }
          .opt-ribbon .opt-letter { font-size: 20px; }
          .opt-ribbon .opt-text { font-size: 12.5px; }
          .mode-title { font-size: 14.5px; }
        }

        /* D-RES-4: label skill tidak boleh terpotong di layar sangat sempit */
        @media (max-width: 390px) {
          .skill-btn { width: 50px; height: 50px; }
          .skill-label { font-size: 8px; letter-spacing: .15px; }
        }

        /* D-RES-11: target sentuh ≥40px di ≤430 (opsi jawaban + tombol ghost) */
        @media (max-width: 430px) {
          .opt-ribbon { padding: 10px 12px; }
          .btn.ghost { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; }
        }

        /* D-RES-12: rapatkan arena pada layar pendek agar HUD tidak beririsan area soal */
        @media (max-width: 360px) and (max-height: 760px) {
          .arena-scene { padding: 5px 5px 6px; }
          .topbar { margin-bottom: 4px; gap: 6px; }
          .mission-ribbon { font-size: 10.5px; padding: 5px 10px; }
          .stage { min-height: 200px; }
          .hero-standee { bottom: 18%; width: clamp(100px, 26vw, 128px); }
          .fighter.enemy { bottom: 2%; width: clamp(84px, 22vw, 110px); }
          .sprite { width: clamp(84px, 22vw, 110px); }
          .party-hud { top: 4%; padding: 4px 7px; max-width: 180px; }
          .party-medal { width: 30px; height: 30px; }
          .cmd-window { padding: 6px 7px 9px; }
        }

        @media (min-width: 1024px) {
          .stage { margin: 0 -8px; }
          .fighter.enemy { width: clamp(160px, 22vw, 280px); }
          .sprite { width: clamp(160px, 22vw, 280px); }
          .hero-standee { width: clamp(200px, 24vw, 320px); }
          .cmd-window { max-width: 800px; width: 100%; margin: 0 auto; }
          .q-text { font-size: 16.5px; }
          .opt-ribbon .opt-text { font-size: 14.5px; }
          .opt-ribbon { padding: 10px 14px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sprite, .sprite-act, .q-panel, .dmgfx, .dim-overlay, .hud-combo, .bossintro, .bossintro-word, .phaseban, .endscreen, .np-hpbar.np-segbreak,
          .pt, .boss-core, .hero-standee, .hero-standee .hero-flash, .enemy-move, .slash, .projectile, .bg-shift, .opt-ribbon, .scene-shake {
            animation: none !important;
          }
          .hero-standee { opacity: 1; }
          .np-hpfill, .mini-fill { transition: none !important; }
        }
      `}</style>
    </div>
  );
}
