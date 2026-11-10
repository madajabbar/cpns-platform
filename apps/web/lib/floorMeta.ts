"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "./api";
import { getToken } from "./auth";
import { DEFAULT_TRACK } from "./tracks";

/**
 * Ketersediaan lantai dari server (GET /battle/meta, JWT) — satu-satunya
 * sumber kebenaran setelah bundel soal dihapus dari build web. Mengembalikan
 * Map<key lantai, jumlah soal>. Kosong saat belum login / gagal → pemanggil
 * memperlakukan semua lantai sebagai tersedia (battle-time API yang memutuskan).
 */
export function useFloorAvailability(track: string = DEFAULT_TRACK): Map<string, number> {
  const [counts, setCounts] = useState<Map<string, number>>(new Map());
  useEffect(() => {
    let alive = true;
    const token = getToken();
    if (!token) return;
    (async () => {
      try {
        const meta = await apiFetch<{ key: string; count: number }[]>(
          `/battle/meta?track=${encodeURIComponent(track)}`,
          { token },
        );
        if (!alive) return;
        setCounts(new Map(meta.map((m) => [m.key, m.count])));
      } catch {
        /* biarkan kosong → default tersedia */
      }
    })();
    return () => {
      alive = false;
    };
  }, [track]);
  return counts;
}
