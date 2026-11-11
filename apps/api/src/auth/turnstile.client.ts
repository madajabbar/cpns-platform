import { Injectable } from "@nestjs/common";
import { turnstileConfig } from "../config";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Klien Cloudflare Turnstile — verifikasi token sisi server via siteverify.
 * Ketika TURNSTILE_ENABLED=false, verify() selalu mengembalikan true
 * (tidak menahan apa pun) agar perilaku default persis seperti sekarang.
 * Gagal jaringan / respon tak valid diperlakukan sebagai gagal (fail-closed).
 */
@Injectable()
export class TurnstileClient {
  async verify(token: string): Promise<boolean> {
    const cfg = turnstileConfig();
    if (!cfg.enabled) return true;
    if (!token) return false;
    try {
      const res = await fetch(VERIFY_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ secret: cfg.secretKey, response: token }),
      });
      if (!res.ok) return false;
      const j = (await res.json()) as { success?: boolean };
      return j.success === true;
    } catch {
      return false;
    }
  }
}
