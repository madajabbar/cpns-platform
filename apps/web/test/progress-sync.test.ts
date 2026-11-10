import assert from "node:assert";
import { setSession, clearSession } from "../lib/auth";
import { saveProgress, type PlayerProgress } from "../lib/progress";
import { setPushDebounceMs, flushPendingNow } from "../lib/progress-sync";
import { DEFAULT_TRACK } from "../lib/tracks";

setPushDebounceMs(15);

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
}

const A = {
  token: "TA",
  user: { id: "A", email: "a@x.y", nama: null, jenjang: null, prodiId: null },
};
const B = {
  token: "TB",
  user: { id: "B", email: "b@x.y", nama: null, jenjang: null, prodiId: null },
};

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

type Call = { url: string; method: string; body?: unknown; token?: string };
type Routes = (call: Call) => { status: number; body?: unknown };

function makeFetch(routes: Routes): { calls: Call[] } {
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
      statusText: route.status === 500 ? "Internal Server Error" : "",
      json: async () => route.body,
    } as Response;
  };
  return { calls };
}

const putCallsOf = (calls: Call[]) =>
  calls.filter((c) => c.method === "PUT" && c.url.includes("/me/progress"));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const okRoutes = (): Routes => (call) => ({ status: 200, body: call.body });

async function main(): Promise<void> {
  // 1) login + simpan hasil battle → PUT terpanggil bawa blob terbaru & namespace akun
  {
    resetStorage();
    setSession(A);
    const { calls } = makeFetch(okRoutes());
    saveProgress(p({ xp: 50 }), DEFAULT_TRACK, "A");
    await sleep(60);
    const putCalls = putCallsOf(calls);
    assert.equal(putCalls.length, 1, "tepat satu PUT setelah simpan");
    const body = putCalls[0].body as PlayerProgress;
    assert.equal(body.xp, 50, "blob yang dikirim = hasil terbaru");
    assert.equal(putCalls[0].token, "Bearer TA", "pakai token akun aktif");
  }

  // 2) beberapa simpan cepat → ter-coalesce: sedikit panggilan, isi = terakhir
  {
    resetStorage();
    setSession(A);
    const { calls } = makeFetch(okRoutes());
    saveProgress(p({ xp: 10 }), DEFAULT_TRACK, "A");
    saveProgress(p({ xp: 20 }), DEFAULT_TRACK, "A");
    saveProgress(p({ xp: 30 }), DEFAULT_TRACK, "A");
    await sleep(60);
    const putCalls = putCallsOf(calls);
    assert.equal(putCalls.length, 1, "banyak simpan = satu PUT (coalesce)");
    assert.equal((putCalls[0].body as PlayerProgress).xp, 30);
  }

  // 3) tamu → nol PUT
  {
    resetStorage();
    const { calls } = makeFetch(okRoutes());
    saveProgress(p({ xp: 5 }), DEFAULT_TRACK, "guest");
    await sleep(60);
    assert.equal(putCallsOf(calls).length, 0, "tamu tidak boleh PUT");
  }

  // 4) PUT gagal → simpan berikutnya mencoba lagi (diam-diam, 2 PUT)
  {
    resetStorage();
    setSession(A);
    let first = true;
    const { calls } = makeFetch(() => {
      if (first) {
        first = false;
        return { status: 500 };
      }
      return { status: 200 };
    });
    saveProgress(p({ xp: 10 }), DEFAULT_TRACK, "A");
    await sleep(60); // percobaan pertama gagal, ditelan
    saveProgress(p({ xp: 20 }), DEFAULT_TRACK, "A");
    await sleep(60); // percobaan kedua sukses
    const putCalls = putCallsOf(calls);
    assert.equal(putCalls.length, 2, "gagal sekali lalu retry saat simpan berikutnya");
    assert.equal((putCalls[1].body as PlayerProgress).xp, 20);
  }

  // 5) ganti akun sebelum pemicu → jangan bocor ke akun lain
  {
    resetStorage();
    setSession(A);
    const { calls } = makeFetch(okRoutes());
    saveProgress(p({ xp: 40 }), DEFAULT_TRACK, "A");
    clearSession();
    setSession(B);
    await sleep(60);
    assert.equal(putCallsOf(calls).length, 0, "jangan PUT di bawah akun lain");
  }

  // 6) flushPendingNow → PUT langsung tanpa menunggu debounce (mis. pagehide)
  {
    resetStorage();
    setSession(A);
    const { calls } = makeFetch(okRoutes());
    saveProgress(p({ xp: 60 }), DEFAULT_TRACK, "A");
    await sleep(5); // sebelum jendela debounce habis
    flushPendingNow();
    await sleep(40);
    const putCalls = putCallsOf(calls);
    assert.equal(putCalls.length, 1, "flushPendingNow mengirim PUT segera");
    assert.equal((putCalls[0].body as PlayerProgress).xp, 60);
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
console.log("progress-sync.test: ALL PASS");
