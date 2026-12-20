/** Donasi sukarela, env-gated: tombol hanya tampil bila NEXT_PUBLIC_DONATION_URL terpasang. */
export function donationUrl(env: Record<string, string | undefined>): string | null {
  const url = env.NEXT_PUBLIC_DONATION_URL?.trim();
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
