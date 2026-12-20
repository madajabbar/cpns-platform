"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, apiFetch } from "../../lib/api";
import { clearSession, getToken } from "../../lib/auth";
import { clearEntitlementCache } from "../../lib/entitlement";
import { lbMine, lbSetVisible } from "../../lib/leaderboard";
import { levelFromXp, xpInLevel } from "../../lib/math";
import { DEFAULT_TRACK, TRACK_META } from "../../lib/tracks";
import { loadProgress, saveProgress } from "../../lib/progress";
import { fetchProfile, saveProfileNama, type ProfileView } from "../../lib/profile";
import BackButton from "../../components/BackButton";
import FeedbackButton from "../../components/FeedbackButton";
import { sound } from "../../lib/sound";

const C = {
  bg: "var(--bg)",
  card: "var(--panel)",
  text: "var(--ink)",
  sub: "var(--muted)",
  accent: "var(--a)",
  green: "var(--b)",
  red: "var(--a)",
  border: "var(--line)",
};

const FONT = "var(--font-body)";

function cardStyle(): React.CSSProperties {
  return {
    background: C.card,
    borderRadius: 20,
    padding: "22px 20px",
    border: `1.5px dashed ${C.border}`,
    boxShadow: "0 4px 16px rgba(16,24,40,.05)",
  };
}

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      className="pf-toggle"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    >
      <span
        style={{
          position: "relative",
          display: "block",
          width: 48,
          height: 28,
          borderRadius: 14,
          background: on ? C.accent : "var(--line)",
          transition: "background .15s",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: on ? 23 : 3,
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "var(--panel2)",
            transition: "left .15s",
          }}
        />
      </span>
    </button>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 14px", color: C.text }}>
      {children}
    </h2>
  );
}

interface TrackProgress {
  xp: number;
  streak: number;
  exists: boolean;
}

const EMPTY_TRACK: TrackProgress = { xp: 0, streak: 0, exists: false };

export default function ProfilPage() {
  const router = useRouter();
  const token = getToken();

  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [checking, setChecking] = useState(true);

  const [namaDraft, setNamaDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [namaErr, setNamaErr] = useState("");
  const [namaSaved, setNamaSaved] = useState(false);

  const [prog, setProg] = useState<Record<string, TrackProgress>>({});
  const [lb, setLb] = useState<Record<string, boolean>>({});

  // Guard login: tamu → /masuk?kembali=/profil.
  useEffect(() => {
    if (!token) {
      router.replace("/masuk?kembali=/profil");
      return;
    }
    void loadAll();
  }, [token]);

  const loadAll = useCallback(async () => {
    setLoadErr("");
    try {
      const p = await fetchProfile();
      setProfile(p);

      // Ringkasan progres server per track + visibilitas leaderboard.
      const pg: Record<string, TrackProgress> = {};
      const lbv: Record<string, boolean> = {};
      for (const m of TRACK_META) {
        const slug = m.slug;
        try {
          const res = await apiFetch<{ data: Partial<Record<string, unknown>> }>(
            `/me/progress?track=${encodeURIComponent(slug)}`,
            { token: token as string },
          );
          pg[slug] = {
            xp: Number(res?.data?.xp) || 0,
            streak: Number(res?.data?.streak) || 0,
            exists: true,
          };
        } catch (e) {
          if (e instanceof ApiError && e.status === 404) {
            pg[slug] = { ...EMPTY_TRACK };
          } else {
            pg[slug] = { ...EMPTY_TRACK };
          }
        }
        try {
          const mine = await lbMine(token as string, slug);
          lbv[slug] = mine?.visible ?? true;
        } catch {
          lbv[slug] = true;
        }
      }
      setProg(pg);
      setLb(lbv);
    } catch (e) {
      setLoadErr(e instanceof ApiError ? e.message : "Gagal memuat profil.");
    } finally {
      setChecking(false);
    }
  }, [token]);

  async function onSaveNama(e: React.FormEvent) {
    e.preventDefault();
    setNamaErr("");
    setNamaSaved(false);
    const nama = namaDraft.trim();
    if (!nama) {
      setNamaErr("Nama tidak boleh kosong.");
      return;
    }
    if (nama.length > 40) {
      setNamaErr("Nama maksimal 40 karakter.");
      return;
    }
    setSaving(true);
    try {
      const updated = await saveProfileNama(nama);
      setProfile(updated);
      setNamaSaved(true);
      // Sinkronkan nama ke progres lokal agar header /main ikut terbarui tanpa reload.
      for (const slug of [DEFAULT_TRACK, "utbk"]) {
        const cur = loadProgress(slug);
        if (cur.name !== nama) saveProgress({ ...cur, name: nama }, slug);
      }
    } catch (e) {
      setNamaErr(e instanceof ApiError ? e.message : "Gagal menyimpan nama.");
    } finally {
      setSaving(false);
    }
  }

  async function onToggleLb(track: string, visible: boolean) {
    const prev = lb[track];
    setLb({ ...lb, [track]: visible });
    try {
      await lbSetVisible(token!, visible, track);
    } catch {
      setLb({ ...lb, [track]: prev }); // rollback
    }
  }

  function onLogout() {
    clearSession();
    clearEntitlementCache();
    router.push("/");
  }

  if (checking) {
    return (
      <main style={{ minHeight: "100vh", background: C.bg, fontFamily: FONT, color: C.text, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: 14, color: C.sub }}>Memuat profil…</div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main style={{ minHeight: "100vh", background: C.bg, fontFamily: FONT, color: C.text, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ maxWidth: 360, textAlign: "center" }}>
          <div style={{ color: C.red, marginBottom: 12 }}>{loadErr || "Sesi tidak valid."}</div>
          <Link href="/masuk?kembali=/profil" style={{ color: C.accent, fontWeight: 600, fontSize: 14 }}>
            Masuk kembali
          </Link>
        </div>
      </main>
    );
  }

  const levelCpns = levelFromXp(prog[DEFAULT_TRACK]?.xp ?? 0);
  const levelUtbk = levelFromXp(prog.utbk?.xp ?? 0);
  const totalXp = (prog[DEFAULT_TRACK]?.xp ?? 0) + (prog.utbk?.xp ?? 0);
  const streak = Math.max(prog[DEFAULT_TRACK]?.streak ?? 0, prog.utbk?.streak ?? 0);
  const joined = profile.createdAt ? new Date(profile.createdAt).toLocaleDateString("id-ID", { year: "numeric", month: "long", day: "numeric" }) : null;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: C.bg,
        fontFamily: FONT,
        color: C.text,
        padding: "24px 16px 48px",
      }}
    >
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <div className="motif-band" style={{ marginBottom: 18 }} />
        <span className="badge">Profil Petualang</span>
        <h1 className="display" style={{ fontSize: "2.4rem", margin: "12px 0 8px" }}>Jejak Perjalananmu</h1>
        <p style={{ color: C.sub, maxWidth: 640, margin: "0 0 22px" }}>Login hanya untuk menyimpan progres ini — landing dan pencarian formasi tetap publik untuk semua orang.</p>
        <BackButton fallback="/main" style={{ marginBottom: 16 }} />

        {/* Identitas */}
        <div className="pf-grid">
        <div style={cardStyle()}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <div
              style={{
                width: 104,
                height: 104,
                borderRadius: "50%",
                background: C.accent,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 40,
                fontWeight: 800,
              }}
            >
              {(profile.nama || profile.email).slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="display" style={{ fontSize: "1.7rem" }}>{profile.nama || "Petualang Vidya"}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.green }}>Level {Math.max(levelCpns, levelUtbk)} · Gelar: {streak >= 7 ? "Streak 7 Hari" : totalXp > 0 ? "Petualang Berprogres" : "Petualang Baru"}</div>
              <div style={{ fontSize: 14, color: C.sub }}>{profile.email}</div>
            </div>
          </div>

          <form onSubmit={onSaveNama}>
            <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>
              Nama tampilan
            </label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                className="pf-nama-input"
                value={namaDraft}
                onChange={(e) => { setNamaDraft(e.target.value); setNamaSaved(false); }}
                placeholder="Nama tampilan"
                maxLength={40}
                style={{
                  flex: "1 1 160px",
                  minWidth: 0,
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: `1.5px dashed ${C.border}`,
                  fontSize: 15,
                  color: C.text,
                  background: "var(--panel2)",
                  outline: "none",
                }}
              />
              <button
                className="pf-simpan-btn"
                type="submit"
                disabled={saving}
                style={{
                  background: C.accent,
                  color: "var(--on-a)",
                  border: "none",
                  borderRadius: 12,
                  padding: "0 16px",
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: saving ? "default" : "pointer",
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
            {namaErr && <div style={{ color: C.red, fontSize: 13, marginTop: 8 }}>{namaErr}</div>}
            {namaSaved && <div style={{ color: C.green, fontSize: 13, marginTop: 8 }}>Nama tersimpan.</div>}
          </form>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
            <Badge>Metode: {profile.method === "google" ? "Google" : "Email"}</Badge>
            {joined && <Badge>Bergabung {joined}</Badge>}
          </div>

          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700 }}>
              <span>XP menuju Level {Math.max(levelCpns, levelUtbk) + 1}</span>
              <span>{xpInLevel(totalXp)} / 100 XP · total {totalXp} XP</span>
            </div>
            <div style={{ height: 15, borderRadius: 999, background: "var(--panel2)", overflow: "hidden", marginTop: 6 }}>
              <div style={{ height: "100%", width: `${xpInLevel(totalXp)}%`, background: "var(--c)", transition: "width .5s" }} />
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 16 }} aria-label={`Streak belajar ${streak} hari beruntun`}>
              {["S","S","R","K","J","S","M"].map((d, i) => (
                <span key={i} style={{ width: 34, height: 34, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, background: i < Math.min(streak, 7) ? "var(--a)" : "var(--panel2)", color: i < Math.min(streak, 7) ? "var(--on-a)" : C.sub, border: `1.5px dashed ${C.border}` }}>{d}</span>
              ))}
            </div>
            <div style={{ fontSize: 13, color: C.sub, marginTop: 6 }}>Streak belajar {streak} hari beruntun</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
              {streak >= 7 && <span className="stamp">Streak 7 Hari</span>}
              {totalXp > 0 && <span className="stamp" style={{ borderColor: "var(--b)", color: "var(--b)" }}>Petualang Berprogres</span>}
              {totalXp === 0 && <span className="badge badge-soon">Stempel pertama menunggumu</span>}
            </div>
          </div>
        </div>

        {/* Ringkasan progres */}
        <div style={cardStyle()}>
          <SectionTitle>Progres per Dunia</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 18 }}>
            <Stat label="Level" value={String(Math.max(levelCpns, levelUtbk))} />
            <Stat label="XP total" value={String(totalXp)} />
            <Stat label="Streak" value={String(streak) + " hari"} />
          </div>
          {TRACK_META.filter((m) => m.slug === "cpns" || m.slug === "utbk").map((m) => {
            const p = prog[m.slug];
            const lv = levelFromXp(p?.xp ?? 0);
            return (
              <div key={m.slug} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: `1px solid ${C.border}` }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{m.nama}</div>
                  <div style={{ fontSize: 13, color: C.sub }}>
                    {p?.exists && p.xp > 0 ? `${m.slug === "utbk" ? "Dunia UTBK-SNBT" : "Dunia CPNS"} — Level ${lv} · ${p.xp} XP · streak ${p.streak} hari` : "Belum ada progres — rute ini menunggumu"}
                  </div>
                  <div style={{ height: 12, borderRadius: 999, background: "var(--panel2)", overflow: "hidden", marginTop: 6, minWidth: 180 }}>
                    <div style={{ height: "100%", width: `${xpInLevel(p?.xp ?? 0)}%`, background: m.slug === "utbk" ? "var(--a)" : "var(--b)", transition: "width .5s" }} />
                  </div>
                </div>
                <Link href={`/dunia${m.slug === "utbk" ? "/utbk" : ""}`} style={{ color: C.accent, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                  Buka →
                </Link>
              </div>
            );
          })}
          <div style={{ background: "var(--panel2)", border: `1.5px dashed ${C.border}`, borderRadius: 14, padding: "12px 14px", marginTop: 16 }}>
            <span className="hand">Kak Nara: </span>
            {totalXp > 0
              ? "Sedikit lagi naik level! Selesaikan satu battle lagi hari ini, streak-mu aman dan bos fase terakhir menunggumu."
              : "Selamat datang, petualang! Selesaikan battle pertamamu hari ini, stempel pertamamu langsung tercap."}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
            <Link className="btn btn-primary" href="/battle">Lanjut Battle →</Link>
            <Link className="btn btn-secondary" href="/peta-perjalanan">Lihat Peta Perjalanan</Link>
            <Link className="btn btn-secondary" href="/formasi">Lihat Formasiku</Link>
          </div>
        </div>
        </div>

        {/* Koleksi Stempel Perjalanan */}
        <div style={{ ...cardStyle(), marginTop: 16 }}>
          <div style={{ borderTop: `2px dashed ${C.border}`, paddingTop: 16 }}>
            <h2 className="display" style={{ fontSize: "1.5rem", margin: "0 0 8px" }}>Koleksi Stempel Perjalanan</h2>
            <p style={{ color: C.sub, margin: "0 0 18px", maxWidth: 760 }}>Setiap bab yang selesai, streak yang terjaga, dan bos yang tumbang tercap jadi stempel tinta di paspor petualanganmu. Yang masih pudar berarti belum tercap — rute berikutnya menunggumu di peta.</p>
            <div className="pf-stamps">
              {[
                { nama: "Lulus Wilayah TWK", catatan: "Belum tercap · bab di peta", on: false },
                { nama: "Streak 7 Hari", catatan: streak >= 7 ? "Api belajar menyala · tercap" : `Belum tercap · streak ${streak} hari`, on: streak >= 7 },
                { nama: "Pemburu Formasi", catatan: "Belum tercap · simpan formasi pertama", on: false },
                { nama: "Kombo ×10", catatan: "Belum tercap · sepuluh serangan beruntun", on: false },
                { nama: "Bos Gerbang SKD Tumbang", catatan: "Belum tercap · menanti di battle", on: false },
                { nama: "Lulus Wilayah TIU", catatan: "Belum tercap · bab aktif", on: false },
                { nama: "Penjelajah TKP", catatan: "Belum tercap · bab berikutnya", on: false },
                { nama: "Penakluk Try Out Multi-Fase", catatan: "Belum tercap · bos terakhir", on: false },
              ].map((st, i) => (
                <div key={st.nama} className="pf-stamp" style={{ transform: `rotate(${i % 2 ? 2.5 : -2.5}deg)`, opacity: st.on ? 1 : 0.55, borderColor: ["var(--a)", "var(--b)", "var(--c-deep)"][i % 3], color: ["var(--a)", "var(--b)", "var(--c-deep)"][i % 3] }}>
                  <div style={{ fontWeight: 900, textTransform: "uppercase", letterSpacing: ".04em" }}>{st.nama}</div>
                  <div style={{ fontSize: 12, color: C.sub, marginTop: 4 }}>{st.catatan}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Semua gratis */}
        <div style={{ ...cardStyle(), marginTop: 16 }}>
          <SectionTitle>Semua Gratis</SectionTitle>
          <div style={{ fontSize: 14, color: C.sub }}>
            <span style={{ color: C.green, fontWeight: 700 }}>
              Seluruh fitur terbuka untuk semua akun.
            </span>
          </div>
        </div>

        {/* Pengaturan */}
        <div style={{ ...cardStyle(), marginTop: 16 }}>
          <SectionTitle>Pengaturan</SectionTitle>

          <div style={{ fontSize: 13, fontWeight: 700, margin: "14px 0 6px" }}>Visibilitas papan peringkat</div>
          {TRACK_META.filter((m) => m.slug === "cpns" || m.slug === "utbk").map((m) => (
            <div key={m.slug} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: `1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{m.nama}</div>
                <div style={{ fontSize: 12, color: C.sub }}>Tampil di papan peringkat</div>
              </div>
              <Toggle
                on={lb[m.slug] ?? true}
                onChange={(v) => onToggleLb(m.slug, v)}
                label={`Visibilitas leaderboard ${m.nama}`}
              />
            </div>
          ))}

          <div style={{ fontSize: 13, fontWeight: 700, margin: "14px 0 6px" }}>Preferensi suara</div>
          <SettingRow label="Musik" sub="Musik latar" on={sound.musicEnabled()} onChange={(v) => sound.setMusic(v)} />
          <SettingRow label="Efek suara" sub="SFX & jingle" on={sound.sfxEnabled()} onChange={(v) => sound.setSfx(v)} />
        </div>

        {/* Masukan pengguna */}
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <FeedbackButton variant="profil" />
        </div>

        {/* Logout */}
        <div style={{ marginTop: 16, textAlign: "center" }}>
          <button
            className="pf-logout"
            onClick={onLogout}
            style={{
              background: "transparent",
              color: C.red,
              border: `1px solid ${C.red}`,
              borderRadius: 12,
              padding: "10px 20px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Keluar
          </button>
        </div>
        <style>{`
          .pf-grid { display: grid; grid-template-columns: .9fr 1.1fr; gap: 16px; align-items: start; }
          .pf-stamps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
          .pf-stamp { border: 2px dashed; border-radius: 16px; padding: 16px 12px; text-align: center; background: var(--panel); min-height: 96px; display: flex; flex-direction: column; justify-content: center; }
          @media (max-width: 760px) { .pf-grid { grid-template-columns: 1fr; } .pf-stamps { grid-template-columns: repeat(2, 1fr); } }
          .pf-toggle { border: none; background: transparent; cursor: pointer; padding: 0; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
          @media (max-width: 430px) {
            .pf-nama-input { min-height: 44px !important; }
            .pf-simpan-btn { min-height: 44px !important; }
            .pf-grid { display: grid; grid-template-columns: .9fr 1.1fr; gap: 16px; align-items: start; }
          .pf-stamps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
          .pf-stamp { border: 2px dashed; border-radius: 16px; padding: 16px 12px; text-align: center; background: var(--panel); min-height: 96px; display: flex; flex-direction: column; justify-content: center; }
          @media (max-width: 760px) { .pf-grid { grid-template-columns: 1fr; } .pf-stamps { grid-template-columns: repeat(2, 1fr); } }
          .pf-toggle { min-height: 40px; }
            .pf-logout { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; }
            .pf-gratis-cta { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; }
          }
        `}</style>
      </div>
    </main>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ background: "var(--panel2)", color: C.accent, fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999 }}>
      {children}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: "var(--panel2)", borderRadius: 14, padding: "12px 10px", textAlign: "center" }}>
      <div style={{ fontSize: 18, fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function SettingRow({
  label,
  sub,
  on,
  onChange,
}: {
  label: string;
  sub: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: `1px solid ${C.border}` }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 12, color: C.sub }}>{sub}</div>
      </div>
      <Toggle on={on} onChange={onChange} label={label} />
    </div>
  );
}
