"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, apiFetch } from "../../lib/api";
import { clearSession, getToken } from "../../lib/auth";
import { clearEntitlementCache, useEntitlement } from "../../lib/entitlement";
import { lbMine, lbSetVisible } from "../../lib/leaderboard";
import { levelFromXp } from "../../lib/math";
import { DEFAULT_TRACK, TRACK_META } from "../../lib/tracks";
import { loadProgress, saveProgress } from "../../lib/progress";
import { fetchProfile, saveProfileNama, type ProfileView } from "../../lib/profile";
import BackButton from "../../components/BackButton";
import { sound } from "../../lib/sound";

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

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

function cardStyle(): React.CSSProperties {
  return {
    background: C.card,
    borderRadius: 20,
    padding: "22px 20px",
    border: `1px solid ${C.border}`,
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
          background: on ? C.accent : "#cbd5e1",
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
            background: "#fff",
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

  const ent = useEntitlement();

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
      setNamaDraft(p.nama ?? "");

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
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <BackButton fallback="/main" style={{ marginBottom: 16 }} />

        {/* Identitas */}
        <div style={cardStyle()}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: C.accent,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              {(profile.nama || profile.email).slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{profile.nama || "Belum diatur"}</div>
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
                  border: `1px solid ${C.border}`,
                  fontSize: 15,
                  color: C.text,
                  background: "#fff",
                  outline: "none",
                }}
              />
              <button
                className="pf-simpan-btn"
                type="submit"
                disabled={saving}
                style={{
                  background: C.accent,
                  color: "#fff",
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
        </div>

        {/* Ringkasan progres */}
        <div style={{ ...cardStyle(), marginTop: 16 }}>
          <SectionTitle>Ringkasan progres</SectionTitle>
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
                    {p?.exists && p.xp > 0 ? `Level ${lv} · ${p.xp} XP` : "Belum ada progres"}
                  </div>
                </div>
                <Link href={`/dunia${m.slug === "utbk" ? "/utbk" : ""}`} style={{ color: C.accent, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                  Buka →
                </Link>
              </div>
            );
          })}
        </div>

        {/* Status premium */}
        <div style={{ ...cardStyle(), marginTop: 16 }}>
          <SectionTitle>Status Premium</SectionTitle>
          <div style={{ fontSize: 14, color: C.sub }}>
            {ent.level === "premium" ? (
              <span style={{ color: C.green, fontWeight: 700 }}>
                Premium aktif {ent.premiumUntil ? `s.d. ${new Date(ent.premiumUntil).toLocaleDateString("id-ID")}` : ""}
              </span>
            ) : ent.level === "rewarded_ad" ? (
              <span>
                Akses iklan {ent.temporaryUntil ? `s.d. ${new Date(ent.temporaryUntil).toLocaleDateString("id-ID")}` : ""}
              </span>
            ) : (
              <span>Belum premium.</span>
            )}
          </div>
          {ent.level !== "premium" && (
            <Link href="/premium" className="pf-premium-cta" style={{ display: "inline-block", marginTop: 12, background: C.accent, color: "#fff", padding: "10px 18px", borderRadius: 12, fontWeight: 700, fontSize: 14, textDecoration: "none" }}>
              Lihat Premium
            </Link>
          )}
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

        {/* Logout */}
        <div style={{ marginTop: 24, textAlign: "center" }}>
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
          .pf-toggle { border: none; background: transparent; cursor: pointer; padding: 0; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
          @media (max-width: 430px) {
            .pf-nama-input { min-height: 44px !important; }
            .pf-simpan-btn { min-height: 44px !important; }
            .pf-toggle { min-height: 40px; }
            .pf-logout { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; }
            .pf-premium-cta { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; }
          }
        `}</style>
      </div>
    </main>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ background: "#eef2ff", color: C.accent, fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999 }}>
      {children}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: "#f8fafc", borderRadius: 14, padding: "12px 10px", textAlign: "center" }}>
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
