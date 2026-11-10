import assert from "node:assert";
import { ApiError, apiFetch } from "../lib/api";
import {
  mergeProgress,
  planTrackerMerge,
  syncAfterLogin,
  type ServerProgress,
} from "../lib/sync";
import type { PlayerProgress } from "../lib/progress";
import type { TrackerEntry } from "../lib/tracker";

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

function tr(id: string, status = "Belum dilamar", savedAt = "1"): TrackerEntry {
  return {
    id,
    status: status as TrackerEntry["status"],
    savedAt,
    snapshot: {
      jabatan: "J",
      instansi: "KLHK",
      unit_penempatan: "U",
      lokasi: "L",
      kuota: 1,
      jenjang: "S-1",
      kualifikasi_raw: "S-1 X",
      sumber_url: "http://s",
      group: "Exact",
    },
  };
}

// ---- mergeProgress: last-write-wins ----
// lokal lebih baru → lokal menang
{
  const local = p({ updatedAt: "2026-01-02T00:00:00Z" });
  const server = p({ xp: 5, updatedAt: "2026-01-01T00:00:00Z" });
  const r = mergeProgress(local, server);
  assert.equal(r.source, "local");
  assert.equal(r.winner, local);
}

// server lebih baru → server menang
{
  const local = p({ xp: 1, updatedAt: "2026-01-01T00:00:00Z" });
  const server = p({ xp: 5, updatedAt: "2026-01-02T00:00:00Z" });
  const r = mergeProgress(local, server);
  assert.equal(r.source, "server");
  assert.equal(r.winner.xp, 5);
}

// tie → server menang (updatedAt sama)
{
  const local = p({ xp: 1, updatedAt: "2026-01-01T00:00:00Z" });
  const server = p({ xp: 5, updatedAt: "2026-01-01T00:00:00Z" });
  const r = mergeProgress(local, server, "2026-01-01T00:00:00Z");
  assert.equal(r.source, "server");
}

// server kosong (tanpa updatedAt) + lokal ada → lokal menang
{
  const local = p({ xp: 10, updatedAt: "2026-01-02T00:00:00Z" });
  const r = mergeProgress(local, null);
  assert.equal(r.source, "local");
}

// ---- planTrackerMerge ----
// entri lokal belum ada di server → POST
{
  const local = [tr("a"), tr("b")];
  const server = [tr("a")];
  const plan = planTrackerMerge(local, server);
  assert.equal(plan.toCreate.length, 1);
  assert.equal(plan.toCreate[0].id, "b");
  assert.equal(plan.toPatch.length, 0);
}

// status beda & lokal lebih baru → PATCH
{
  const local = [tr("a", "SKD", "5")];
  const server = [tr("a", "Belum dilamar", "1")];
  const plan = planTrackerMerge(local, server);
  assert.equal(plan.toPatch.length, 1);
  assert.equal(plan.toPatch[0].id, "a");
  assert.equal(plan.toPatch[0].status, "SKD");
  assert.equal(plan.toCreate.length, 0);
}

// status beda tapi server lebih baru → tidak patch, tidak create
{
  const local = [tr("a", "SKD", "1")];
  const server = [tr("a", "Selesai", "9")];
  const plan = planTrackerMerge(local, server);
  assert.equal(plan.toPatch.length, 0);
  assert.equal(plan.toCreate.length, 0);
}

// ---- syncAfterLogin (mock fetch) ----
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
// tanpa token → tidak manggil server sama sekali
{
  resetStorage();
  const { calls } = makeFetch(() => {
    throw new Error("tidak boleh manggil server tanpa token");
  });
  const report = await syncAfterLogin();
  assert.equal(report.progressSource, "none");
  assert.equal(report.trackerCreated, 0);
  assert.equal(calls.length, 0);
}

// server kosong (404) + lokal ada → unggah progres (migrasi sekali)
{
  resetStorage();
  const local = p({ xp: 120, updatedAt: "2026-01-02T00:00:00Z" });
    globalThis.localStorage.setItem("misinip_progress_v1", JSON.stringify(local));
    globalThis.localStorage.setItem(
    "misinip_auth_v1",
    JSON.stringify({ token: "T", user: { id: "1", email: "a@b.c", nama: null, jenjang: null, prodiId: null } }),
  );

  const { calls } = makeFetch((call) => {
    if (call.url.includes("/me/progress") && call.method === "GET") {
      return { status: 404 };
    }
    if (call.url.includes("/me/progress") && call.method === "PUT") {
      assert.deepEqual(call.body, local);
      return { status: 200, body: call.body };
    }
    if (call.url.endsWith("/me/tracker") && call.method === "GET") {
      return { status: 200, body: [] };
    }
    throw new Error("route tak dikenal: " + call.url);
  });

  const report = await syncAfterLogin();
  assert.equal(report.progressSource, "local");
  assert.ok(calls.some((c) => c.method === "PUT" && c.url.includes("/me/progress")));
}

// server lebih baru → lokal disinkron dari server
{
  resetStorage();
  const local = p({ xp: 1, updatedAt: "2026-01-01T00:00:00Z" });
    globalThis.localStorage.setItem("misinip_progress_v1", JSON.stringify(local));
    globalThis.localStorage.setItem(
    "misinip_auth_v1",
    JSON.stringify({ token: "T", user: { id: "1", email: "a@b.c", nama: null, jenjang: null, prodiId: null } }),
  );

  const serverProg: ServerProgress = {
    data: p({ xp: 50, updatedAt: "2026-01-03T00:00:00Z" }),
    updatedAt: "2026-01-03T00:00:00Z",
  };

  const { calls } = makeFetch((call) => {
    if (call.url.includes("/me/progress") && call.method === "GET") {
      return { status: 200, body: serverProg };
    }
    if (call.url.endsWith("/me/tracker")) {
      return { status: 200, body: [] };
    }
    throw new Error("route tak dikenal: " + call.url);
  });

  const report = await syncAfterLogin();
  assert.equal(report.progressSource, "server");
  assert.ok(!calls.some((c) => c.method === "PUT"));
    const stored = JSON.parse(globalThis.localStorage.getItem("misinip_progress_v1:1")!);
  assert.equal(stored.xp, 50);
}

// lokal lebih baru → unggah ke server
{
  resetStorage();
  const local = p({ xp: 90, updatedAt: "2026-01-05T00:00:00Z" });
    globalThis.localStorage.setItem("misinip_progress_v1:1", JSON.stringify(local));
    globalThis.localStorage.setItem(
    "misinip_auth_v1",
    JSON.stringify({ token: "T", user: { id: "1", email: "a@b.c", nama: null, jenjang: null, prodiId: null } }),
  );

  const { calls } = makeFetch((call) => {
    if (call.url.includes("/me/progress") && call.method === "GET") {
      return {
        status: 200,
        body: { data: p({ xp: 10, updatedAt: "2026-01-01T00:00:00Z" }), updatedAt: "2026-01-01T00:00:00Z" },
      };
    }
    if (call.url.includes("/me/progress") && call.method === "PUT") {
      assert.equal((call.body as PlayerProgress).xp, 90);
      return { status: 200, body: call.body };
    }
    if (call.url.endsWith("/me/tracker")) {
      return { status: 200, body: [] };
    }
    throw new Error("route tak dikenal: " + call.url);
  });

  const report = await syncAfterLogin();
  assert.equal(report.progressSource, "local");
  assert.ok(calls.some((c) => c.method === "PUT"));
}

}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
console.log("sync.test: ALL PASS");
