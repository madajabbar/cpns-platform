"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { BattleResult, Subtes } from "../../lib/types";
import {
  loadProgress,
  saveProgress,
  markActive,
  addXp,
  recordWrong,
  clearWrong,
  levelOf,
} from "../../lib/progress";
import { AMBANG_TWK, AMBANG_TIU, AMBANG_TKP } from "../../lib/math";
import { subtesFor } from "../../lib/trackconfig";
import { DEFAULT_TRACK } from "../../lib/tracks";
import ProgressBar from "../../components/ProgressBar";
import BackButton from "../../components/BackButton";
import KakNaraDialog from "../../components/KakNaraDialog";
import { sound } from "../../lib/sound";
import { isVictory, didLevelUp } from "../../lib/results";
import { recordAnswers } from "../../lib/analytics";
import { currentQuests, applyBattleToQuests } from "../../lib/quests";
import { useEntitlement } from "../../lib/entitlement";

const AMBANG: Record<string, number> = {
  TWK: AMBANG_TWK,
  TIU: AMBANG_TIU,
  TKP: AMBANG_TKP,
};
const KEY = "misinip_result_pending";
const FIRST_BATTLE_KEY = "vidya_first_battle_done";

const TITLE: Record<string, string> = {
  drill: "Hasil Drill",
  boss: "Hasil Try Out #1",
  remedial: "Hasil Kamp Perbaikan",
};

function titleFor(result: { mode: string; tryoutId?: number }): string {
  if (result.mode === "boss" && result.tryoutId) {
    return `Hasil Try Out #${result.tryoutId}`;
  }
  return TITLE[result.mode] ?? "Hasil";
}

function teaser(text: string): string {
  const t = (text || "").trim();
  return t.length > 120 ? t.slice(0, 120) + "…" : t;
}

const FIRST_LINES_WIN = [
  "Pertempuran pertamamu usai — dan kau berdiri tegak!",
  "Terus asah tiap gerbang; lawan makin kuat.",
  "Aku bangga. Lanjutkan, Pejuang.",
];
const FIRST_LINES_LOSE = [
  "Jangan patah arang — ini baru awal.",
  "Catat mana yang salah, lalu kembali ke Kamp Perbaikan.",
  "Lawan berikutnya akan menemukanmu lebih siap.",
];

export default function Results() {
  const ent = useEntitlement();
  const fullDiscussion = ent.level !== "none";
  const [result, setResult] = useState<BattleResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [levelUp, setLevelUp] = useState(false);
  const [bonusMisi, setBonusMisi] = useState(0);
  const [prevLevel, setPrevLevel] = useState(1);
  const [newLevel, setNewLevel] = useState(1);
  const [afterBattle, setAfterBattle] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(KEY);
    } catch {
      raw = null;
    }
    if (!raw) {
      setLoaded(true);
      return;
    }
    let r: BattleResult;
    try {
      r = JSON.parse(raw);
    } catch {
      sessionStorage.removeItem(KEY);
      setLoaded(true);
      return;
    }
    sessionStorage.removeItem(KEY);

    // Urutan persistensi tidak berubah (engine/progres perilaku sama).
    const rTrack = r.track ?? DEFAULT_TRACK;
    let p = loadProgress(rTrack);
    const prevLevel = levelOf(p);
    p = markActive(p);
    // misi harian: catat progres + bonus XP kosmetik level
    const qs = currentQuests(p.quests);
    const { quests, bonusXp } = applyBattleToQuests(qs, r);
    p = { ...p, quests };
    const gained = r.xp + bonusXp;
    p = addXp(p, gained);
    p = recordWrong(p, r.answered.filter((a) => !a.correct).map((a) => a.q.id));
    p = recordAnswers(p, r); // riwayat jawaban untuk analitik kelemahan
    if (r.mode === "boss") p = { ...p, lastBoss: r };
    if (r.mode === "remedial") p = clearWrong(p, r.questions.map((q) => q.id));
    saveProgress(p, rTrack);

    const up = didLevelUp(prevLevel, prevLevel + gained);
    setPrevLevel(prevLevel);
    setNewLevel(levelOf(p));
    setLevelUp(up);
    setBonusMisi(bonusXp);
    setResult(r);
    setLoaded(true);
    done.current = true;

    // audio
    sound.stopMusic(); // hentikan BGM battle
    const win = isVictory(r);
    sound.jingle(win ? "victory" : "defeat");
    if (win && r.mode === "boss" && r.bossCleared) {
      window.setTimeout(() => sound.sfx("unlock"), 900);
    }
    if (up) {
      window.setTimeout(() => sound.jingle("levelup"), 1200);
    }

    // dialog Kak Nara setelah pertempuran pertama
    let seen = true;
    try {
      seen = localStorage.getItem(FIRST_BATTLE_KEY) === "1";
    } catch {
      seen = true;
    }
    if (!seen) setAfterBattle(true);
  }, []);

  function closeAfterBattle() {
    setAfterBattle(false);
    try {
      localStorage.setItem(FIRST_BATTLE_KEY, "1");
    } catch {
      /* abaikan */
    }
  }

  if (!loaded) {
    return <div style={{ background: "#0a0e1e", minHeight: "100vh" }} />;
  }

  if (!result) {
    return (
      <main style={{ background: "#0a0e1e", minHeight: "100vh", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 420, margin: "0 auto", padding: "40px 20px", textAlign: "center", color: "#efe8d8" }}>
          <div style={{ fontSize: "18px", fontWeight: 700, marginBottom: 8 }}>Belum ada hasil pertempuran</div>
          <div style={{ fontSize: "14px", color: "#8a7a5c", marginBottom: 20 }}>
            Selesaikan drill, try out, atau kamp perbaikan dulu.
          </div>
          <Link href="/main" style={{ color: "#d9b45b", fontWeight: 600 }}>Kembali ke Peta</Link>
        </div>
      </main>
    );
  }

  const win = isVictory(result);
  const track = result.track ?? DEFAULT_TRACK;
  const byId = new Map(result.answered.map((a) => [a.q.id, a]));

  return (
    <main
      style={{
        background: "radial-gradient(120% 120% at 50% 0%, #1a2140 0%, #10142a 45%, #090c1a 100%)",
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        color: "#efe8d8",
      }}
    >
      <div className="jr-res" style={{ maxWidth: 520, margin: "0 auto", padding: "28px 20px 56px" }}>
        <BackButton
          fallback={result.track === "utbk" ? "/dunia/utbk" : "/main"}
          invert
          style={{ marginBottom: 18 }}
        />
        <div className="jr-head">
          <div className="jr-title">{titleFor(result)}</div>
          <div className="jr-sub">{win ? "Kemenangan · Rangkuman perjuanganmu" : "Jangan menyerah · Rangkuman perjuanganmu"}</div>
        </div>

        {/* Banner menang/kalah */}
        <div className={`jr-banner ${win ? "jr-win" : "jr-lose"}`}>
          <div className="jr-banner-text">
            {win
              ? result.mode === "boss"
                ? "🏆 BOS BESAR BERHASIL DIKALAHKAN!"
                : "PERTEMPURAN DIMENANGKAN!"
              : "BELUM LOLOS SEMUA GERBANG"}
          </div>
          <div className="jr-banner-sub">
            {win
              ? result.mode === "boss"
                ? "Gerbang besar terbuka — lanjutkan perjalananmu."
                : "Setiap langkah membawamu makin dekat ke puncak."
              : "Catat pembahasan di bawah, lalu coba lagi."}
          </div>
        </div>

        {/* Statistik */}
        <div className="jr-card jr-stats">
          <div className="jr-stat">
            <div className="jr-stat-num jr-green">{result.totalBenar}</div>
            <div className="jr-stat-label">Benar</div>
          </div>
          <div className="jr-stat">
            <div className="jr-stat-num jr-red">{result.totalSalah}</div>
            <div className="jr-stat-label">Salah</div>
          </div>
          <div className="jr-stat">
            <div className="jr-stat-num jr-gold">+{result.xp}</div>
            <div className="jr-stat-label">XP Diperoleh</div>
          </div>
        </div>
        {bonusMisi > 0 && (
          <div style={{ textAlign: "center", fontSize: 12, color: "#d9b45b", marginTop: -6, marginBottom: 12 }}>
            +{bonusMisi} XP bonus misi harian
          </div>
        )}

        {/* Level */}
        <div className="jr-card jr-level">
          <div className="jr-level-nums">
            <span className="jr-level-old">Lv {prevLevel}</span>
            <span className="jr-level-arrow">→</span>
            <span className="jr-level-new">Lv {newLevel}</span>
          </div>
          {levelUp && (
            <div className="jr-levelup">✨ NAIK LEVEL! ✨</div>
          )}
        </div>

        {/* Gerbang subtes */}
        <div className="jr-card">
          <div className="jr-card-title">Hasil per Gerbang</div>
          {subtesFor(track).map((st) => {
            const s = result.subtes.find((x) => x.subtes === st);
            if (!s) return null;
            if (track === "utbk") {
              return (
                <div key={st} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600 }}>{st}</span>
                    <span style={{ fontWeight: 700, color: "#d9b45b" }}>
                      {Math.round((s.benar / Math.max(1, s.benar + s.salah)) * 100)}% benar · skor {s.skor}
                    </span>
                  </div>
                  <ProgressBar value={s.skor} max={800} color="#d9b45b" />
                  <div style={{ fontSize: 11, color: "#8a7a5c", marginTop: 4 }}>
                    Skor latihan (estimasi) 200–800 · bukan skor resmi (IRT)
                  </div>
                </div>
              );
            }
            const threshold = AMBANG[st];
            return (
              <div key={st} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{st}</span>
                  <span style={{ fontWeight: 700, color: s.lolos ? "#5fd68a" : "#f2707a" }}>
                    {s.lolos ? "LOLOS" : "BELUM"} · {s.skor}/{threshold}
                  </span>
                </div>
                <ProgressBar value={s.skor} max={threshold} color={s.lolos ? "#5fd68a" : "#d9b45b"} />
              </div>
            );
          })}
        </div>

        {/* Loot = pembahasan */}
        <div className="jr-card-title jr-loot-title">Pembahasan — Barang Rampasan</div>
        {result.questions.map((q, i) => {
          const a = byId.get(q.id);
          const chosen = a ? a.chosen : "";
          const correct = a ? a.correct : false;
          const chosenIdx = q.opsi.findIndex((o) => o.kunci === chosen);
          const chosenLetter = chosenIdx >= 0 ? String.fromCharCode(65 + chosenIdx) : "?";
          const correctIdx = q.opsi.findIndex((o) => o.kunci === (a?.kunci_jawaban ?? q.kunci_jawaban));
          const correctLetter = correctIdx >= 0 ? String.fromCharCode(65 + correctIdx) : (a?.kunci_jawaban ?? q.kunci_jawaban);
          return (
            <div key={q.id} className="jr-card jr-loot">
              <div className="jr-loot-meta">
                <span>{q.subtes} · Soal {i + 1}</span>
                <span className={`jr-pill ${correct ? "jr-pill-ok" : "jr-pill-bad"}`}>
                  {correct ? "BENAR" : "SALAH"}
                </span>
              </div>
              <div className="jr-loot-q">{q.pertanyaan}</div>
              <div className="jr-loot-line">
                Jawabanmu: <b style={{ color: correct ? "#5fd68a" : "#f2707a" }}>{chosenLetter}</b>
              </div>
              <div className="jr-loot-line">
                Kunci: <b style={{ color: "#5fd68a" }}>{correctLetter}</b>
              </div>
              <div className="jr-loot-pembahasan">
                <b>Pembahasan:</b> {fullDiscussion ? (a?.pembahasan ?? q.pembahasan) : teaser(a?.pembahasan ?? q.pembahasan)}
              </div>
              {!fullDiscussion && (
                <Link
                  href="/premium"
                  style={{
                    display: "block",
                    marginTop: 8,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: "#d9b45b",
                    textDecoration: "underline",
                  }}
                >
                  Buka Premium untuk pembahasan lengkap
                </Link>
              )}
            </div>
          );
        })}

        {/* Aksi */}
        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <Link href={track === "utbk" ? "/dunia/utbk" : "/main"} className="jr-btn jr-btn-primary">
            {track === "utbk" ? "Kembali ke Dunia UTBK" : "Kembali ke Peta"}
          </Link>
          {!win && (
            <>
              <Link href={`/battle?mode=remedial&track=${track}`} className="jr-btn jr-btn-ghost">
                Masuk Kamp Perbaikan
              </Link>
              <Link href={result.tryoutId ? `/battle?mode=boss&tryout=2&track=${track}` : `/battle?mode=boss&track=${track}`} className="jr-btn jr-btn-ghost">Coba Lagi Try Out</Link>
            </>
          )}
        </div>
      </div>

      {afterBattle && (
        <KakNaraDialog
          lines={win ? FIRST_LINES_WIN : FIRST_LINES_LOSE}
          onDone={closeAfterBattle}
        />
      )}

      <style>{`
        .jr-res { }
        .jr-head { text-align: center; margin-bottom: 18px; }
        .jr-title { font-size: 24px; font-weight: 800; letter-spacing: .5px; color: #fff6e0; text-shadow: 0 2px 8px rgba(0,0,0,.6); }
        .jr-sub { font-size: 13px; color: #cbb478; margin-top: 4px; }
        .jr-banner {
          border-radius: 16px; padding: 16px 18px; text-align: center; margin-bottom: 14px;
          border: 1.5px solid; animation: jrIn .45s cubic-bezier(.22,.6,.25,1);
        }
        .jr-win { background: linear-gradient(160deg, rgba(80,150,90,.28), rgba(20,50,30,.4)); border-color: rgba(95,214,138,.6); }
        .jr-lose { background: linear-gradient(160deg, rgba(150,90,70,.22), rgba(50,20,20,.4)); border-color: rgba(242,112,122,.5); }
        .jr-banner-text { font-size: 16px; font-weight: 800; color: #fff6e0; }
        .jr-banner-sub { font-size: 12px; color: #cbb478; margin-top: 4px; }
        .jr-card {
          background: rgba(10,14,30,.82); border: 1px solid rgba(217,180,91,.35);
          border-radius: 14px; padding: 18px; margin-bottom: 12px; animation: jrIn .5s cubic-bezier(.22,.6,.25,1);
        }
        .jr-stats { display: flex; justify-content: space-around; text-align: center; }
        .jr-stat-num { font-size: 22px; font-weight: 800; }
        .jr-stat-label { font-size: 12px; color: #8a7a5c; margin-top: 2px; }
        .jr-green { color: #5fd68a; }
        .jr-red { color: #f2707a; }
        .jr-gold { color: #d9b45b; }
        .jr-level { display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .jr-level-nums { display: flex; align-items: center; gap: 14px; font-size: 18px; font-weight: 800; }
        .jr-level-old { color: #8a7a5c; text-decoration: line-through; }
        .jr-level-arrow { color: #cbb478; }
        .jr-level-new { color: #d9b45b; }
        .jr-levelup {
          font-weight: 800; color: #ffd166; font-size: 14px; letter-spacing: 1px;
          animation: jrSparkle 1s ease-in-out infinite;
        }
        .jr-card-title { font-weight: 700; font-size: 15px; margin: 24px 0 12px; color: #fff6e0; }
        .jr-loot-title { }
        .jr-loot { padding: 14px 16px; }
        .jr-loot-meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 12px; color: #cbb478; font-weight: 600; }
        .jr-pill { font-size: 11px; font-weight: 700; color: #fff; border-radius: 999px; padding: 3px 10px; }
        .jr-pill-ok { background: #168a4e; }
        .jr-pill-bad { background: #b23a44; }
        .jr-loot-q { font-size: 14px; line-height: 1.5; margin-bottom: 10px; }
        .jr-loot-line { font-size: 13px; color: #a99d82; margin-bottom: 4px; }
        .jr-loot-pembahasan { font-size: 13px; line-height: 1.5; background: rgba(255,255,255,.05); border-radius: 10px; padding: 10px 12px; margin-top: 8px; color: #d8d2c2; }
        .jr-btn {
          display: block; text-align: center; font-weight: 700; font-size: 14px; padding: 14px;
          border-radius: 14px; text-decoration: none; transition: transform .1s, filter .15s;
        }
        .jr-btn:active { transform: translateY(1px); }
        .jr-btn-primary { background: #d9b45b; color: #231a08; box-shadow: 0 6px 20px rgba(217,180,91,.25); }
        .jr-btn-primary:hover { filter: brightness(1.06); }
        .jr-btn-ghost { background: rgba(255,255,255,.05); color: #efe8d8; border: 1px solid rgba(217,180,91,.45); }
        .jr-btn-ghost:hover { background: rgba(217,180,91,.15); }
        @keyframes jrIn { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes jrSparkle { 0%,100% { opacity: .55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.04); } }
        @media (max-width: 430px) {
          .jr-title { font-size: 20px; }
          .jr-card { padding: 15px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .jr-banner, .jr-card, .jr-levelup { animation: none !important; }
        }
      `}</style>
    </main>
  );
}
