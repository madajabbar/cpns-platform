import type { IncomingMessage, ServerResponse } from "http";
import { createApp } from "./app.factory";

/**
 * Adapter Vercel Function untuk API NestJS (irisan 3).
 *
 * - Instance Nest + Express dibuat SEKALI lalu di-cache di level modul:
 *   invocation hangat berikutnya memakai instance yang sama (termasuk
 *   pool Postgres kecil ke pooler Neon), cold start hanya membayar
 *   bootstrap sekali per instance function.
 * - TIDAK menjalankan migrasi saat startup: skema Neon disiapkan
 *   sekali jalan lewat CLI migrasi (npm run migrate, direct URL)
 *   sebelum deploy/cutover. Function tidak boleh DDL per cold start.
 * - Prefix "api": entry tunggal apps/api/api/index.js menerima
 *   /api/... lewat rewrites vercel.json persis seperti rute Nest di
 *   bawah prefix itu, sehingga frontend cukup
 *   NEXT_PUBLIC_API_URL=/api (satu domain, lewat rewrite web) atau
 *   https://<project-api>.vercel.app/api. Prefix bare yang di-rewrite
 *   ke function yang sama (/health, /auth/..., /battle/...) dinormalkan
 *   handler dengan menambah /api, dan /api polos -> /api/health,
 *   agar domain API langsung bisa diuji tanpa menebak prefix.
 * - Payments tetap dorman: PAYMENTS_ENABLED tidak dihidupkan di sini.
 */
type Handler = (req: IncomingMessage, res: ServerResponse) => void;

let cached: Promise<Handler> | null = null;

export function getServerlessHandler(): Promise<Handler> {
  if (!cached) {
    cached = createApp({ globalPrefix: "api" }).then(
      ({ server }) => server as unknown as Handler,
    );
    // Bootstrap gagal tidak boleh mengunci instance selamanya.
    cached.catch(() => {
      cached = null;
    });
  }
  return cached;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const server = await getServerlessHandler();
  if (req.url) {
    const [pathname, query] = req.url.split("?", 2);
    let normalized = pathname;
    if (pathname === "/api" || pathname === "/api/" || pathname === "/") {
      normalized = "/api/health";
    } else if (!pathname.startsWith("/api/")) {
      normalized = `/api${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
    }
    if (normalized !== pathname) {
      req.url = query ? `${normalized}?${query}` : normalized;
    }
  }
  server(req, res);
}

/** Hanya untuk test: paksa bootstrap ulang pada invocation berikut. */
export function resetServerlessCacheForTest(): void {
  cached = null;
}
