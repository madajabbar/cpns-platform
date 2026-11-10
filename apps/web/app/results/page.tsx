"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { BattleResult, Subtes } from "../../lib/types";
import { loadProgress, saveProgress, markActive, addXp, recordWrong, clearWrong } from "../../lib/progress";
import { AMBANG_TWK, AMBANG_TIU, AMBANG_TKP } from "../../lib/math";
import ProgressBar from "../../components/ProgressBar";

const AMBANG: Record<Subtes, number> = {
  TWK: AMBANG_TWK,
  TIU: AMBANG_TIU,
  TKP: AMBANG_TKP,
};
const SUBTES_LIST: Subtes[] = ["TWK", "TIU", "TKP"];
const KEY = "misinip_result_pending";

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  green: "#22a06b",
  red: "#e0454f",
  accent: "#4a6cf7",
  border: "#eef1f6",
};

const TITLE: Record<string, string> = {
  drill: "Hasil Drill",
  boss: "Hasil Try Out #1",
  remedial: "Hasil Kamp Perbaikan",
};

export default function Results() {
  const [result, setResult] = useState<BattleResult | null>(null);
  const [loaded, setLoaded] = useState(false);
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

    // Persistence order
    let p = loadProgress();
    p = markActive(p);
    p = addXp(p, r.xp);
    p = recordWrong(p, r.answered.filter((a) => !a.correct).map((a) => a.q.id));
    if (r.mode === "boss") p = { ...p, lastBoss: r };
    if (r.mode === "remedial") p = clearWrong(p, r.questions.map((q) => q.id));
    saveProgress(p);

    setResult(r);
    setLoaded(true);
    done.current = true;
  }, []);

  if (!loaded) {
    return <div style={{ background: C.bg, minHeight: "100vh" }} />;
  }

  if (!result) {
    return (
      <main style={{ background: C.bg, minHeight: "100vh", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 420, margin: "0 auto", padding: "40px 20px", textAlign: "center", color: C.text }}>
          <div style={{ fontSize: "18px", fontWeight: 700, marginBottom: 8 }}>
            Belum ada hasil pertempuran
          </div>
          <div style={{ fontSize: "14px", color: C.sub, marginBottom: 20 }}>
            Selesaikan drill, try out, atau kamp perbaikan dulu.
          </div>
          <Link href="/main" style={{ color: C.green, fontWeight: 600 }}>Kembali ke Peta</Link>
        </div>
      </main>
    );
  }

  const byId = new Map(result.answered.map((a) => [a.q.id, a]));

  return (
    <main style={{ background: C.bg, minHeight: "100vh", fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", color: C.text }}>
      <div style={{ maxWidth: 420, margin: "0 auto", padding: "24px 20px 48px" }}>
        {/* Title + boss banner */}
        <h1 style={{ fontSize: "24px", fontWeight: 800, margin: "0 0 4px" }}>{TITLE[result.mode] ?? "Hasil"}</h1>
        <div style={{ fontSize: "13px", color: C.sub, marginBottom: 16 }}>
          Rangkuman perjuanganmu
        </div>

        {result.mode === "boss" && (
          <div style={{ background: C.green, color: "#fff", borderRadius: 14, padding: "12px 16px", fontWeight: 700, fontSize: 14, marginBottom: 16 }}>
            {result.bossCleared ? "🏆 BOS BESAR BERHASIL DIKALAHKAN!" : "Belum lolos semua gerbang — coba lagi!"}
          </div>
        )}

        {/* Subtes gerbang */}
        <div style={{ background: C.card, borderRadius: 20, padding: 20, border: `1px solid ${C.border}`, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Hasil per Gerbang</div>
          {SUBTES_LIST.map((st) => {
            const s = result.subtes.find((x) => x.subtes === st);
            if (!s) return null;
            const threshold = AMBANG[st];
            return (
              <div key={st} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{st}</span>
                  <span style={{ fontWeight: 700, color: s.lolos ? C.green : C.red }}>
                    {s.lolos ? "LOLOS" : "BELUM"} · {s.skor}/{threshold}
                  </span>
                </div>
                <ProgressBar value={s.skor} max={threshold} color={s.lolos ? C.green : C.accent} />
              </div>
            );
          })}
        </div>

        {/* Summary stats */}
        {(result.mode === "drill" || result.mode === "remedial") && (
          <div style={{ background: C.card, borderRadius: 20, padding: 20, border: `1px solid ${C.border}`, marginBottom: 16, display: "flex", justifyContent: "space-around", textAlign: "center" }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.green }}>{result.totalBenar}</div>
              <div style={{ fontSize: 12, color: C.sub }}>Benar</div>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.red }}>{result.totalSalah}</div>
              <div style={{ fontSize: 12, color: C.sub }}>Salah</div>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>+{result.xp}</div>
              <div style={{ fontSize: 12, color: C.sub }}>XP Diperoleh</div>
            </div>
          </div>
        )}

        {result.mode === "boss" && (
          <div style={{ background: C.card, borderRadius: 20, padding: 20, border: `1px solid ${C.border}`, marginBottom: 16, display: "flex", justifyContent: "space-around", textAlign: "center" }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.green }}>{result.totalBenar}</div>
              <div style={{ fontSize: 12, color: C.sub }}>Benar</div>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.red }}>{result.totalSalah}</div>
              <div style={{ fontSize: 12, color: C.sub }}>Salah</div>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>+{result.xp}</div>
              <div style={{ fontSize: 12, color: C.sub }}>XP Diperoleh</div>
            </div>
          </div>
        )}

        {/* Loot */}
        <div style={{ fontWeight: 700, fontSize: 15, margin: "24px 0 12px" }}>Pembahasan Soal</div>
        {result.questions.map((q, i) => {
          const a = byId.get(q.id);
          const chosen = a ? a.chosen : "";
          const correct = a ? a.correct : false;
          const chosenIdx = q.opsi.findIndex((o) => o.kunci === chosen);
          const chosenLetter = chosenIdx >= 0 ? String.fromCharCode(65 + chosenIdx) : "?";
          const correctIdx = q.opsi.findIndex((o) => o.kunci === q.kunci_jawaban);
          const correctLetter = correctIdx >= 0 ? String.fromCharCode(65 + correctIdx) : q.kunci_jawaban;
          return (
            <div key={q.id} style={{ background: C.card, borderRadius: 16, padding: "16px 18px", border: `1px solid ${C.border}`, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: C.sub, fontWeight: 600 }}>{q.subtes} · Soal {i + 1}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#fff", background: correct ? C.green : C.red, borderRadius: 999, padding: "3px 10px" }}>
                  {correct ? "BENAR" : "SALAH"}
                </span>
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.5, marginBottom: 10 }}>{q.pertanyaan}</div>
              <div style={{ fontSize: 13, color: C.sub, marginBottom: 4 }}>
                Jawabanmu: <b style={{ color: correct ? C.green : C.red }}>{chosenLetter}</b>
              </div>
              <div style={{ fontSize: 13, color: C.sub, marginBottom: 10 }}>
                Kunci: <b style={{ color: C.green }}>{correctLetter}</b>
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.5, background: "#f2f5f9", borderRadius: 10, padding: "10px 12px", color: C.text }}>
                <b>Pembahasan:</b> {q.pembahasan}
              </div>
            </div>
          );
        })}

        <div style={{ marginTop: 24 }}>
          <Link href="/main" style={{ display: "block", textAlign: "center", background: C.accent, color: "#fff", fontWeight: 700, padding: "14px", borderRadius: 14, textDecoration: "none", fontSize: 14 }}>
            Kembali ke Peta
          </Link>
        </div>
      </div>
    </main>
  );
}
