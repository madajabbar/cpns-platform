/**
 * Base API dari env NEXT_PUBLIC_API_URL (inlined saat build).
 * Tanpa env, fallback-nya relatif "/api" (satu domain: rewrite web
 * ke Vercel Function API, lihat next.config.mjs) — bukan hardcode
 * domain API lama, agar preview tidak diam-diam menembak produksi.
 * Selama transisi, isi NEXT_PUBLIC_API_URL eksplisit di Vercel:
 * API lama (fallback) atau "/api" sesudah cutover serverless.
 * Dev lokal: NEXT_PUBLIC_API_URL=http://localhost:3001.
 */
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "/api"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string | null;
  body?: unknown;
}

export async function apiFetch<T = unknown>(
  path: string,
  opts: ApiFetchOptions = {},
): Promise<T> {
  const { method = "GET", token, body } = opts;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = (await res.json()) as { message?: string };
      if (typeof data.message === "string") message = data.message;
    } catch {
      // body bukan JSON — biarkan statusText
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return null as T;
  return (await res.json()) as T;
}
