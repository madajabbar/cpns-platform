import assert from "node:assert";
import { setSession, clearSession, getSession } from "../lib/auth";
import { loadProgress, saveProgress, type PlayerProgress } from "../lib/progress";
import { syncAfterLogin } from "../lib/sync";
import { currentNs, isMigrated } from "../lib/namespace";
import { loadEntitlements, clearEntitlementCache } from "../lib/entitlement";
import { DEFAULT_TRACK } from "../lib/tracks";

// ---- shim localStorage + window (Node tanpa DOM) ----
class FakeLocalStorage {
  store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  key(i: number): string | null {
    return [...this.store.keys()][i] ?? null;
  }
  getItem(k: string): string | null {
    return this.store.has(k) ? (this.store.get(k) as string) : null;
  }
  setItem(k: string, v: string): void {
    this.store.set(k, v);
  }
  removeItem(k: string): void {
    this.store.delete(k);
  }
}

(globalThis as any).window = {};
(globalThis as any).localStorage = new FakeLocalStorage();

function resetStorage(): void {
  ((globalThis as any).localStorage as FakeLocalStorage).store.clear();
  clearEntitlementCache();
}

function p(over: Partial<PlayerProgress> = {}): PlayerProgress {
  return {
    name: "Pejuang",
    xp: 0,
    streak: 0,
    lastActiveDate: "",
    wrongIds: [],
    lastBoss: null,
    ...over,
  };
}

const A = {
  token: "TA",
  user: { id: "A", email: "a@x.y", nama: null, jenjang: null, prodiId: null },
};
const B = {
  token: "TB",
  user: { id: "B", email: "b@x.y", nama: null, jenjang: null, prodiId: null },
};

type Call = { url: string; method: string; body?: unknown; token?: string };

function makeFetch(
  routes: (call: Call) => { status: number; body?: unknown },
): { calls: Call[] } {
  const calls: Call[] = [];
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    let body: unknown;
    if (init?.body) {
      try {
        body = JSON.parse(String(init.body));
      } catch {
        body = init.body;
      }
    }
    const token =
      typeof init?.headers === "object" && init.headers !== null
        ? (init.headers as Record<string, string>)["Authorization"]
        : undefined;
    const call: Call = { url, method, body, token };
    calls.push(call);
    const route = routes(call);
    return {
      ok: route.status >= 200 && route.status < 300,
      status: route.status,
      statusText: route.status === 404 ? "Not Found" : "",
      json: async () => route.body,
    } as Response;
  };
  return { calls };
}

async function main(): Promise<void> {
// 1) Dua akun satu browser: A habiskan kuota → logout → login B (server
//    kosong) → drillUsed B = 0 & XP B tidak mewarisi A.
{
  resetStorage();
  setSession(A);
  saveProgress(
    p({ xp: 200, drillDay: "2026-11-10", drillUsed: 40 }),
    DEFAULT_TRACK,
    "A",
  );

  clearSession();
  assert.equal(currentNs(), "guest"); // ruang aktif kembali ke tamu
  assert.equal(getSession(), null);

  setSession(B);
  const { calls } = makeFetch((call) => {
    if (call.url.includes("/me/progress") && call.method === "GET") {
      return { status: 404 };
    }
    if (call.url.endsWith("/me/tracker")) {
      return { status: 200, body: [] };
    }
    throw new Error("route tak dikenal: " + call.url);
  });

  await syncAfterLogin();

  const b = loadProgress(DEFAULT_TRACK, "B");
  assert.equal(b.xp, 0, "XP B tidak boleh mewarisi A");
  assert.equal(b.drillUsed ?? 0, 0, "kuota drill B harus 0");
  assert.ok(
    !calls.some((c) => c.method === "PUT" && c.url.includes("/me/progress")),
    "tidak boleh unggah progres A ke B",
  );
}

// 2) Migrasi guest → A hanya SATU KALI; setelah itu guest tak lagi menjadi
//    sumber (akun lain tidak pernah jadi sumber migrasi/merge).
{
  resetStorage();
  const guest = p({ xp: 300, updatedAt: "2026-01-01T00:00:00Z" });
  globalThis.localStorage.setItem("misinip_progress_v1", JSON.stringify(guest));

  setSession(A);
  const f1 = makeFetch((call) => {
    if (call.url.includes("/me/progress") && call.method === "GET") {
      return { status: 404 };
    }
    if (call.url.includes("/me/progress") && call.method === "PUT") {
      return { status: 200, body: call.body };
    }
    if (call.url.endsWith("/me/tracker")) {
      return { status: 200, body: [] };
    }
    throw new Error("route tak dikenal: " + call.url);
  });

  await syncAfterLogin();
  assert.ok(
    f1.calls.some(
      (c) =>
        c.method === "PUT" &&
        c.url.includes("/me/progress") &&
        (c.body as PlayerProgress).xp === 300,
    ),
    "migrasi guest→A harus unggah xp 300",
  );
  assert.equal(isMigrated("A"), true);

  // ubah guest setelah migrasi — tidak boleh terlihat lagi oleh akun A
  globalThis.localStorage.setItem(
    "misinip_progress_v1",
    JSON.stringify(p({ xp: 999, updatedAt: "2026-06-01T00:00:00Z" })),
  );

  const serverProg = {
    data: p({ xp: 300, updatedAt: "2026-01-01T00:00:00Z" }),
    updatedAt: "2026-01-01T00:00:00Z",
  };
  const f2 = makeFetch((call) => {
    if (call.url.includes("/me/progress") && call.method === "GET") {
      return { status: 200, body: serverProg };
    }
    if (call.url.includes("/me/progress") && call.method === "PUT") {
      return { status: 200, body: call.body };
    }
    if (call.url.endsWith("/me/tracker")) {
      return { status: 200, body: [] };
    }
    throw new Error("route tak dikenal: " + call.url);
  });

  const r2 = await syncAfterLogin();
  assert.equal(r2.progressSource, "server");
  assert.ok(
    !f2.calls.some((c) => c.method === "PUT"),
    "tidak boleh migrasi ulang dari guest",
  );
  const a2 = loadProgress(DEFAULT_TRACK, "A");
  assert.equal(a2.xp, 300, "A pulih dari server, bukan dari guest (999)");
}

// 3) A login lagi → keadaan A pulih (LWW di dalam namespace akun yang sama).
{
  resetStorage();
  setSession(A);
  saveProgress(
    p({ xp: 700, updatedAt: "2026-06-02T00:00:00Z" }),
    DEFAULT_TRACK,
    "A",
  );

  const f = makeFetch((call) => {
    if (call.url.includes("/me/progress") && call.method === "GET") {
      return {
        status: 200,
        body: {
          data: p({ xp: 450, updatedAt: "2026-06-01T00:00:00Z" }),
          updatedAt: "2026-06-01T00:00:00Z",
        },
      };
    }
    if (call.url.includes("/me/progress") && call.method === "PUT") {
      return { status: 200, body: call.body };
    }
    if (call.url.endsWith("/me/tracker")) {
      return { status: 200, body: [] };
    }
    throw new Error("route tak dikenal: " + call.url);
  });

  const r = await syncAfterLogin();
  assert.equal(r.progressSource, "local");
  assert.ok(
    f.calls.some(
      (c) =>
        c.method === "PUT" &&
        c.url.includes("/me/progress") &&
        (c.body as PlayerProgress).xp === 700,
    ),
    "lokal baru menang → diunggah",
  );
  assert.equal(loadProgress(DEFAULT_TRACK, "A").xp, 700);
}

// 4) Entitlement berganti mengikuti akun — cache per userId, tidak mewarisi.
{
  resetStorage();
  setSession(A);
  makeFetch((call) => {
    if (call.url.includes("/me/entitlements")) {
      return {
        status: 200,
        body: {
          premium: { active: true, until: null },
          temporary: { active: false, until: null },
        },
      };
    }
    throw new Error("route tak dikenal: " + call.url);
  });
  const ea = await loadEntitlements();
  assert.equal(ea.level, "premium");

  setSession(B);
  makeFetch((call) => {
    if (call.url.includes("/me/entitlements")) {
      return {
        status: 200,
        body: {
          premium: { active: false, until: null },
          temporary: { active: false, until: null },
        },
      };
    }
    throw new Error("route tak dikenal: " + call.url);
  });
  const eb = await loadEntitlements();
  assert.equal(eb.level, "none", "B tidak boleh mewarisi premium A");
}
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
console.log("kuota-akun.test: ALL PASS");
