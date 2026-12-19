"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BattleResult, CPNSSubtes, Subtes } from "../../lib/types";
import { loadProgress, levelOf, DEFAULT_PROGRESS, type PlayerProgress } from "../../lib/progress";
import { AMBANG_TWK, AMBANG_TIU, AMBANG_TKP } from "../../lib/math";
import { PRODUCT_NAME } from "../../lib/brand";
import ProgressBar from "../../components/ProgressBar";
import AuthBar from "../../components/AuthBar";
import BackButton from "../../components/BackButton";
import KakNaraDialog from "../../components/KakNaraDialog";
import TravelOverlay from "../../components/TravelOverlay";
import AnalyticsPanel from "../../components/AnalyticsPanel";
import LeaderboardPanel from "../../components/LeaderboardPanel";
import { sound } from "../../lib/sound";
import { currentQuests } from "../../lib/quests";
import { TOWERS, type Floor } from "../../lib/towers";
import { useFloorAvailability } from "../../lib/floorMeta";

const AMBANG: Record<CPNSSubtes, number> = {
  TWK: AMBANG_TWK,
  TIU: AMBANG_TIU,
  TKP: AMBANG_TKP,
};

const SUBTES_LIST: CPNSSubtes[] = ["TWK", "TIU", "TKP"];

const CHAPTER1_KEY = "vidya_chapter1_dialog_seen";
const CHAPTER1_LINES = [
  "Halo, Pejuang. Selamat datang di Perjalanan Vidya.",
  "Aku Kak Nara — teman di perjalananmu menuju NIP.",
  "Di sini kamu berlatih menembus tiga gerbang SKD.",
  "Setiap jawaban benar menjadi seranganmu; yang salah menjadi pelajaran.",
  "Pilih menara mana pun untuk mulai. Aku menemanimu.",
];
const BOSS_LINES = [
  "Inilah dia — Bos Besar: Try Out #1.",
  "Seratus sepuluh soal dalam seratus menit.",
  "Lewati semua ambang gerbang, dan kau buka jalan ke puncak.",
  "Tenangkan napasmu. Kita mulai kapan pun kau siap.",
];

const C = {
  bg: "#f5f7fa",
  card: "#ffffff",
  text: "#1c2333",
  sub: "#6b7280",
  accent: "#4a6cf7",
  green: "#22a06b",
  red: "#e0454f",
  border: "#eef1f6",
};

const card: React.CSSProperties = {
  background: C.card,
  borderRadius: "20px",
  padding: "24px",
  boxShadow: "0 1px 3px rgba(16,24,40,.06)",
  border: `1px solid ${C.border}`,
  width: "100%",
  boxSizing: "border-box",
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ flex: 1, textAlign: "center" as const }}>
      <div style={{ fontSize: "20px", fontWeight: 700, color: C.text }}>{value}</div>
      <div style={{ fontSize: "12px", color: C.sub, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function GerbangCard({ boss }: { boss: BattleResult | null }) {
  const scored = boss
    ? boss.subtes.filter((s) => s.skor > 0)
    : [];
  return (
    <div style={card}>
      <div style={{ fontSize: "15px", fontWeight: 700, color: C.text, marginBottom: 4 }}>
        Nilai Try Out Terakhir
      </div>
      <div style={{ fontSize: "12px", color: C.sub, marginBottom: 16 }}>
        Ambang lulus per gerbang
      </div>
      {!boss || scored.length === 0 ? (
        <div style={{ fontSize: "13px", color: C.sub, fontStyle: "italic" }}>
          Belum ada data — selesaikan Try Out #1.
        </div>
      ) : (
        SUBTES_LIST.map((st) => {
          const s = boss.subtes.find((x) => x.subtes === st);
          if (!s) return null;
          const threshold = AMBANG[st];
          const pass = s.skor >= threshold;
          return (
            <div key={st} style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "13px",
                  marginBottom: 6,
                }}
              >
                <span style={{ fontWeight: 600, color: C.text }}>Gerbang {st}</span>
                <span
                  style={{
                    fontWeight: 700,
                    color: pass ? C.green : C.red,
                  }}
                >
                  {s.skor} / {threshold}
                </span>
              </div>
              <ProgressBar
                value={s.skor}
                max={threshold}
                color={pass ? C.green : C.accent}
              />
            </div>
          );
        })
      )}
    </div>
  );
}

function Node({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 14, width: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: C.accent,
            marginTop: 22,
          }}
        />
        <div style={{ width: 2, flex: 1, background: "#d6dde8", marginTop: 6 }} />
      </div>
      <div style={{ flex: 1, paddingBottom: 8 }}>
        <div style={{ fontSize: "15px", fontWeight: 700, color: C.text }}>{title}</div>
        <div style={{ fontSize: "13px", color: C.sub, marginBottom: 12 }}>{subtitle}</div>
        {children}
      </div>
    </div>
  );
}

function BattleButton({ label, href, disabled, badge, onNavigate }: {
  label: string;
  href: string;
  disabled?: boolean;
  badge?: string;
  onNavigate?: (href: string) => void;
}) {
  const box: React.CSSProperties = {
    display: "block",
    padding: "14px 18px",
    borderRadius: "14px",
    background: disabled ? "#eef1f6" : C.accent,
    color: disabled ? "#9aa3b2" : "#fff",
    fontWeight: 700,
    fontSize: "14px",
    textAlign: "center" as const,
    textDecoration: "none",
    cursor: disabled ? "not-allowed" : "pointer",
    marginBottom: 8,
    border: "none",
    fontFamily: "inherit",
  };
  const inner = disabled ? (
    <span>{label} · {badge}</span>
  ) : (
    <span>{label} {badge ? <span style={{ opacity: .85 }}>· {badge}</span> : null}</span>
  );
  if (disabled) return <button style={box} disabled>{inner}</button>;
  if (onNavigate) return <button style={box} onClick={() => onNavigate(href)}>{inner}</button>;
  return <Link href={href} style={box}>{inner}</Link>;
}

function FloorList({ subtes, floors, counts, onNavigate }: { subtes: Subtes; floors: Floor[]; counts: Map<string, number>; onNavigate: (href: string) => void }) {
  // counts kosong (belum login / belum termuat) → semua lantai diperlakukan
  // tersedia; API battle yang memutuskan sesungguhnya.
  const known = counts.size > 0;
  return (
    <div style={{ marginTop: 4 }}>
      {floors.map((f) => {
        const avail = !known || (counts.get(f.key) ?? 0) > 0;
        return (
          <div
            key={f.key}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 13,
              padding: "7px 2px",
              borderTop: `1px solid ${C.border}`,
              gap: 8,
            }}
          >
            <span style={{ color: C.text }}>
              {f.nama}
              <span style={{ color: C.sub, fontSize: 11, marginLeft: 8 }}>
                {f.musuh}
              </span>
            </span>
            {avail ? (
              <button
                className="floor-latih"
                onClick={() => onNavigate(`/battle?mode=drill&subtes=${subtes}&topik=${f.key}`)}
                style={{
                  background: C.card,
                  color: C.accent,
                  border: `1px solid ${C.accent}`,
                  borderRadius: 9,
                  padding: "5px 12px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  whiteSpace: "nowrap",
                }}
              >
                Latih
              </button>
            ) : (
              <span style={{ color: C.sub, fontSize: 11, fontStyle: "italic", textAlign: "right" }}>
                soal lantai ini sedang disiapkan
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  // Progres dibaca dari localStorage HANYA di client. Render pertama server &
  // client sama-sama DEFAULT_PROGRESS agar hydration bersih; data nyata diisi
  // setelah mounted. Menghilangkan React hydration error #418.
  const [p, setP] = useState<PlayerProgress>(() => ({ ...DEFAULT_PROGRESS }));
  useEffect(() => {
    setP(loadProgress());
  }, []);
  const level = levelOf(p);
  const remedialCount = p.wrongIds.length;
  const name = p.name || DEFAULT_PROGRESS.name;
  const router = useRouter();
  const [dialog, setDialog] = useState<null | "chapter1" | "boss">(null);
  const [travel, setTravel] = useState<{ href: string; label: string; sublabel?: string } | null>(null);
  const floorCounts = useFloorAvailability();

  // Transisi perjalanan saat pindah node/bab.
  function go(href: string) {
    let label = "Berangkat";
    let sublabel: string | undefined;
    if (href.includes("mode=boss")) {
      label = "Menuju puncak";
      sublabel = "Pertempuran bos";
    } else if (href.includes("mode=remedial")) {
      label = "Menuju Kamp Perbaikan";
      sublabel = "Ulangi yang salah";
    } else if (href.includes("mode=drill") && href.includes("topik=")) {
      label = "Menanjak lantai";
      sublabel = "Drill terfokus";
    } else if (href.includes("mode=drill")) {
      label = "Memasuki menara";
      sublabel = "Drill";
    } else if (href.startsWith("/formasi")) {
      label = "Membuka peta formasi";
    }
    setTravel({ href, label, sublabel });
    window.setTimeout(() => {
      setTravel(null);
      router.push(href);
    }, 900);
  }

  async function startTryout2() {
    go("/battle?mode=boss&tryout=2");
  }

  async function startTryout4() {
    go("/battle?mode=boss&tryout=4");
  }

  // BGM peta/landing
  useEffect(() => {
    sound.requestMusic("map");
    return () => sound.stopMusic();
  }, []);

  // pembuka Bab 1 — sekali pada kunjungan pertama
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(CHAPTER1_KEY) === "1";
    } catch {
      seen = false;
    }
    if (!seen) setDialog("chapter1");
  }, []);

  function handleDialogDone() {
    const kind = dialog;
    setDialog(null);
    if (kind === "chapter1") {
      try {
        localStorage.setItem(CHAPTER1_KEY, "1");
      } catch {
        /* abaikan */
      }
    } else if (kind === "boss") {
      go("/battle?mode=boss");
    }
  }

  return (
    <main
      style={{
        background: C.bg,
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        color: C.text,
      }}
    >
      <div style={{ maxWidth: "min(760px, 100%)", margin: "0 auto", padding: "24px 20px 48px" }}>
        <BackButton fallback="/dunia" style={{ marginBottom: 16 }} />
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img
              src="/art/heroine.jpg"
              alt=""
              loading="lazy"
              width="46"
              height="46"
              style={{
                width: 46,
                height: 46,
                borderRadius: "50%",
                objectFit: "cover",
                objectPosition: "center 25%",
                border: `2px solid ${C.border}`,
                boxShadow: "0 2px 8px rgba(0,0,0,.12)",
                flex: "none",
              }}
            />
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "15px", fontWeight: 800, letterSpacing: ".3px", color: "#1c2333" }}>
                <img src="/art/vidya-icon.png" alt="" style={{ width: 26, height: 26, borderRadius: 7, display: "block" }} />
                {PRODUCT_NAME}
              </div>
              <div style={{ color: C.sub, fontSize: "13px" }}>Selamat datang, {name}</div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 8,
            }}
          >
            <div
              style={{
                background: C.card,
                borderRadius: "999px",
                padding: "8px 16px",
                border: `1px solid ${C.border}`,
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              Level {level}
            </div>
            <AuthBar />
          </div>
        </div>

        {/* Stats */}
        <div style={{ ...card, display: "flex", marginBottom: 16 }}>
          <Stat label="XP" value={String(p.xp)} />
          <div style={{ width: 1, background: C.border }} />
          <Stat label="Streak" value={`${p.streak}🔥`} />
        </div>

        {/* Misi harian */}
        <div style={{ ...card, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
            <div style={{ fontSize: "15px", fontWeight: 700, color: C.text }}>Misi Harian</div>
            <div style={{ fontSize: "12px", color: C.sub }}>reset tiap hari</div>
          </div>
          {currentQuests(p.quests).missions.map((m) => (
            <div key={m.kind} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: 5 }}>
                <span style={{ color: C.text }}>{m.label}</span>
                <span style={{ color: C.sub }}>{m.done ? "✓ tuntas" : `${m.progress} / ${m.target}`}</span>
              </div>
              <ProgressBar value={m.progress} max={m.target} color={m.done ? C.green : C.accent} />
            </div>
          ))}
        </div>

        {/* Gerbang */}
        <GerbangCard boss={p.lastBoss} />

        {/* Analisa kelemahan */}
        <div style={{ marginBottom: 16 }}>
          <AnalyticsPanel p={p} go={go} />
        </div>

        {/* Journey */}
        <div style={{ marginTop: 24 }}>
          <Node title="Markas" subtitle="Pusat informasi perjuanganmu">
            <div style={{ fontSize: "13px", color: C.sub, lineHeight: 1.5 }}>
              Latih 3 gerbang SKD, lalu taklukkan bos besar. Nilai di bawah ambang = BELUM lulus.
            </div>
          </Node>

          <Node title="Tiga Menara SKD" subtitle="Pilih lantai untuk drill terfokus">
            {SUBTES_LIST.map((st) => {
              const tw = TOWERS.find((t) => t.subtes === st);
              if (!tw) return null;
              return (
                <div key={st} style={{ marginBottom: 18 }}>
                  <div style={{ fontWeight: 700, color: C.text, fontSize: 14, marginBottom: 6 }}>
                    {tw.nama}
                    <span style={{ color: C.sub, fontSize: 12, fontWeight: 400, marginLeft: 8 }}>
                      {tw.tagline}
                    </span>
                  </div>
                  <BattleButton label={`Drill ${st} · semua lantai`} href={`/battle?mode=drill&subtes=${st}`} onNavigate={go} />
                  <FloorList subtes={st} floors={tw.floors} counts={floorCounts} onNavigate={go} />
                </div>
              );
            })}
          </Node>

          <Node title="Bos Besar" subtitle="Try Out #1, #2 & #4 · 110 soal · 100 menit">
            <button
              onClick={() => setDialog("boss")}
              style={{
                display: "block",
                width: "100%",
                padding: "14px 18px",
                borderRadius: "14px",
                background: C.accent,
                color: "#fff",
                fontWeight: 700,
                fontSize: "14px",
                textAlign: "center",
                cursor: "pointer",
                marginBottom: 8,
                border: "none",
                fontFamily: "inherit",
              }}
            >
              Mulai Try Out #1
            </button>
            <button
              onClick={startTryout2}
              style={{
                display: "block",
                width: "100%",
                padding: "14px 18px",
                borderRadius: "14px",
                background: "transparent",
                color: C.accent,
                fontWeight: 700,
                fontSize: "14px",
                textAlign: "center",
                cursor: "pointer",
                border: `1px solid ${C.accent}`,
                fontFamily: "inherit",
              }}
            >
              Mulai Try Out #2
            </button>
            <button
              onClick={startTryout4}
              style={{
                display: "block",
                width: "100%",
                padding: "14px 18px",
                borderRadius: "14px",
                background: "transparent",
                color: C.accent,
                fontWeight: 700,
                fontSize: "14px",
                textAlign: "center",
                cursor: "pointer",
                marginTop: 8,
                border: `1px solid ${C.accent}`,
                fontFamily: "inherit",
              }}
            >
              Mulai Try Out #4
            </button>
          </Node>

          <Node title="Gerbang Formasi" subtitle="Cocokkan jurusan dengan formasi CPNS 2026">
            <BattleButton label="Buka Peta Formasi" href="/formasi" onNavigate={go} />
          </Node>

          <Node title="Kamp Perbaikan" subtitle="Ulangi soal yang masih salah">
            <BattleButton
              label="Masuk Kamp Perbaikan"
              href="/battle?mode=remedial"
              disabled={remedialCount === 0}
              badge={`${remedialCount} soal`}
              onNavigate={go}
            />
            {remedialCount === 0 ? (
              <div style={{ fontSize: "12px", color: C.sub }}>
                Belum ada soal salah yang perlu diulang.
              </div>
            ) : null}
          </Node>
        </div>

        {/* Papan peringkat */}
        <div style={{ marginTop: 24 }}>
          <LeaderboardPanel />
        </div>
        </div>

      {dialog === "chapter1" && (
        <KakNaraDialog lines={CHAPTER1_LINES} onDone={handleDialogDone} />
      )}
      {dialog === "boss" && (
        <KakNaraDialog lines={BOSS_LINES} onDone={handleDialogDone} />
      )}
      {travel && <TravelOverlay label={travel.label} sublabel={travel.sublabel} />}
      <style>{`
        @media (max-width: 430px) {
          .floor-latih { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; padding: 0 12px; }
          .an-cta { min-height: 40px; display: flex; align-items: center; justify-content: center; }
        }
      `}</style>
    </main>
  );
}
