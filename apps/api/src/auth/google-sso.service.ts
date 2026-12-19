import {
  BadRequestException,
  Inject,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import * as crypto from "crypto";
import { googleSsoConfig, webBaseUrl, GoogleSsoConfig } from "../config";
import { DbService, UserRow } from "../db";
import { GoogleGateway, GoogleUserInfo } from "./google-gateway";
import { sign, toPublic, AuthResult } from "./auth.service";
import { TOKEN_STORE, type TokenStore } from "../store/ephemeral-store";

// TTL sesuai misi: state OAuth 10 menit, kode sekali pakai 60 detik.
const STATE_TTL = 10 * 60;
const CODE_TTL = 60;
// Base web berasal dari env WEB_BASE_URL (atau origin redirect URI
// pada bentuk satu domain) — lihat webBaseUrl di config.ts.

const CONSENT_URL = "https://accounts.google.com/o/oauth2/v2/auth";

@Injectable()
export class GoogleAuthService {
  private cfg: GoogleSsoConfig | null;

  constructor(
    private db: DbService,
    @Inject(TOKEN_STORE) private store: TokenStore,
    private gateway: GoogleGateway,
  ) {
    this.cfg = googleSsoConfig();
  }

  /** Mulai alur Google: simpan state lalu kembalikan URL consent. */
  async authUrl(): Promise<string> {
    const cfg = this.requireEnabled();
    const state = crypto.randomBytes(16).toString("hex");
    await this.store.set(`google_oauth_state:${state}`, "1", STATE_TTL);
    const params = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: cfg.redirectUri,
      response_type: "code",
      scope: "openid email profile",
      access_type: "online",
      prompt: "select_account",
      state,
    });
    return `${CONSENT_URL}?${params.toString()}`;
  }

  /** Validasi state, tukar code, cari/tautkan/buat user, terbitkan kode sekali pakai. */
  async callback(code: string | undefined, state: string | undefined): Promise<string> {
    this.requireEnabled();
    if (!code || !state) {
      throw new BadRequestException("Parameter tidak lengkap");
    }
    const stateKey = `google_oauth_state:${state}`;
    const stateOk = this.store.take
      ? await this.store.take(stateKey)
      : await this.store.get(stateKey).then(async (v) => {
          if (v) await this.store.del(stateKey);
          return v;
        });
    if (!stateOk) {
      throw new UnauthorizedException("State tidak valid atau kedaluwarsa");
    }

    const accessToken = await this.gateway.exchangeCode(code);
    const info = await this.gateway.userInfo(accessToken);

    const user = await this.resolveUser(info);
    const oneTime = crypto.randomBytes(24).toString("hex");
    await this.store.set(`google_login_code:${oneTime}`, user.id, CODE_TTL);
    return `${webBaseUrl(this.cfg?.redirectUri)}/masuk/google?code=${encodeURIComponent(oneTime)}`;
  }

  /** Tukar kode sekali pakai → JWT (persis login biasa). Kode hangus. */
  async exchange(code: string | undefined): Promise<AuthResult> {
    this.requireEnabled();
    if (!code) {
      throw new BadRequestException("Kode wajib ada");
    }
    const key = `google_login_code:${code}`;
    const userId = this.store.take
      ? await this.store.take(key)
      : await this.store.get(key).then(async (v) => {
          if (v) await this.store.del(key);
          return v;
        });
    if (!userId) {
      throw new UnauthorizedException("Kode tidak valid atau telah digunakan");
    }
    const user = await this.db.userById(userId);
    if (!user) {
      throw new UnauthorizedException("Akun tidak ditemukan");
    }
    return { token: sign(user), user: toPublic(user) };
  }

  private requireEnabled(): GoogleSsoConfig {
    if (!this.cfg) {
      throw new NotFoundException("Fitur Login Google tidak aktif");
    }
    return this.cfg;
  }

  private async resolveUser(info: GoogleUserInfo): Promise<UserRow> {
    if (info.emailVerified !== true) {
      throw new UnauthorizedException("Email Google belum terverifikasi");
    }
    const bySub = await this.db.userByGoogleSub(info.sub);
    if (bySub) return bySub;

    const byEmail = await this.db.userByEmail(info.email);
    if (byEmail) {
      if (byEmail.google_sub === null) {
        const linked = await this.db.linkGoogleSub(byEmail.id, info.sub);
        if (linked) return linked;
      } else if (byEmail.google_sub === info.sub) {
        return byEmail;
      } else {
        throw new ConflictException("Email tersebut sudah tertaut ke akun Google lain");
      }
    }

    const created = await this.db.createUser({
      email: info.email,
      passwordHash: null,
      googleSub: info.sub,
      nama: info.name ?? undefined,
    });
    return created;
  }
}
