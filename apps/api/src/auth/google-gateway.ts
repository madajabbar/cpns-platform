import { Injectable, UnauthorizedException } from "@nestjs/common";
import { googleSsoConfig } from "../config";

export interface GoogleUserInfo {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
}

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

/**
 * Klien HTTP ke Google (tukar code → token, ambil userinfo).
 * Dipisah dari service agar test bisa menyuntikkan stub userinfo.
 */
@Injectable()
export class GoogleGateway {
  private cfg = googleSsoConfig();

  async exchangeCode(code: string): Promise<string> {
    if (!this.cfg) throw new UnauthorizedException("Login Google tidak aktif");
    const body = new URLSearchParams({
      code,
      client_id: this.cfg.clientId,
      client_secret: this.cfg.clientSecret,
      redirect_uri: this.cfg.redirectUri,
      grant_type: "authorization_code",
    });
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) {
      throw new UnauthorizedException("Akses ke Google ditolak");
    }
    const data = (await res.json()) as { access_token?: string };
    if (!data.access_token) {
      throw new UnauthorizedException("Token akses Google tidak diterima");
    }
    return data.access_token;
  }

  async userInfo(accessToken: string): Promise<GoogleUserInfo> {
    const res = await fetch(USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new UnauthorizedException("Gagal mengambil profil Google");
    }
    const data = (await res.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };
    if (!data.sub || !data.email) {
      throw new UnauthorizedException("Profil Google tidak lengkap");
    }
    return {
      sub: data.sub,
      email: data.email.toLowerCase(),
      emailVerified: Boolean(data.email_verified),
      name: data.name ?? null,
    };
  }
}
