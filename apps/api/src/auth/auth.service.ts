import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { appConfig, turnstileConfig } from "../config";
import { DbService, UserRow } from "../db";
import { AuthRateLimiter } from "./auth-rate-limiter";
import { TurnstileClient } from "./turnstile.client";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface PublicUser {
  id: string;
  email: string;
  nama: string | null;
  jenjang: string | null;
  prodiId: string | null;
  createdAt: Date;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

/** Tampilan profil akun — PublicUser + metode masuk (Google/email). */
export interface ProfileView extends PublicUser {
  method: "google" | "email";
}

export function toPublic(u: UserRow): PublicUser {
  return {
    id: u.id,
    email: u.email,
    nama: u.nama,
    jenjang: u.jenjang,
    prodiId: u.prodi_id,
    createdAt: u.created_at,
  };
}

function toProfile(u: UserRow): ProfileView {
  return {
    ...toPublic(u),
    method: u.google_sub ? "google" : "email",
  };
}

export function sign(user: UserRow): string {
  return jwt.sign(
    { sub: user.id, email: user.email },
    appConfig().jwtSecret,
    { expiresIn: "7d" },
  );
}

@Injectable()
export class AuthService {
  constructor(
    private db: DbService,
    private rate: AuthRateLimiter,
    private turnstile: TurnstileClient,
  ) {}

  async register(
    body: {
      email?: string;
      password?: string;
      nama?: string;
      jenjang?: string;
      prodi_id?: string;
      turnstileToken?: string;
    },
    ip: string,
  ): Promise<AuthResult> {
    await this.rate.assertRegister(ip);

    if (turnstileConfig().enabled) {
      if (!body.turnstileToken) {
        throw new BadRequestException("Verifikasi Turnstile diperlukan");
      }
      if (!(await this.turnstile.verify(body.turnstileToken))) {
        throw new BadRequestException("Verifikasi Turnstile gagal");
      }
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    if (!EMAIL_RE.test(email)) {
      throw new BadRequestException("Format email tidak valid");
    }
    if (password.length < 8) {
      throw new BadRequestException("Password minimal 8 karakter");
    }
    const exists = await this.db.userByEmail(email);
    if (exists) {
      throw new ConflictException("Email sudah terdaftar");
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await this.db.createUser({
      email,
      passwordHash: hash,
      nama: body.nama,
      jenjang: body.jenjang,
      prodiId: body.prodi_id,
    });
    return { token: sign(user), user: toPublic(user) };
  }

  async login(
    body: { email?: string; password?: string },
    ip: string,
  ): Promise<AuthResult> {
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    const lockRetry = await this.rate.accountLockRetry(email);
    if (lockRetry !== null) {
      throw new HttpException(
        { error: "terlalu_banyak_percobaan", retryAfterSec: lockRetry },
        429,
      );
    }
    await this.rate.assertLogin(ip);

    const user = await this.db.userByEmail(email);
    if (!user) {
      void this.rate.recordLoginFailure(email);
      throw new UnauthorizedException("Email atau password salah");
    }
    if (!user.password_hash) {
      void this.rate.recordLoginFailure(email);
      throw new UnauthorizedException(
        user.google_sub ? "Akun ini memakai Login Google" : "Email atau password salah",
      );
    }
    if (!(await bcrypt.compare(password, user.password_hash))) {
      void this.rate.recordLoginFailure(email);
      throw new UnauthorizedException("Email atau password salah");
    }
    await this.rate.clearLoginFailures(email);
    return { token: sign(user), user: toPublic(user) };
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.db.userById(userId);
    if (!user) {
      throw new UnauthorizedException("Akun tidak ditemukan");
    }
    return toPublic(user);
  }

  /** Profil akun (GET /me/profile) — termuat metode masuk. */
  async profile(userId: string): Promise<ProfileView> {
    const user = await this.db.userById(userId);
    if (!user) {
      throw new UnauthorizedException("Akun tidak ditemukan");
    }
    return toProfile(user);
  }

  /**
   * Ganti nama tampilan (PATCH /me/profile). Rantai nama ke blob progres semua
   * track & baris leaderboard agar papan peringkat dan header tetap konsisten.
   */
  async updateNama(userId: string, nama: unknown): Promise<ProfileView> {
    if (typeof nama !== "string") {
      throw new BadRequestException("nama wajib berupa teks");
    }
    const trimmed = nama.trim();
    if (!trimmed) {
      throw new BadRequestException("nama tidak boleh kosong");
    }
    if (trimmed.length > 40) {
      throw new BadRequestException("nama maksimal 40 karakter");
    }
    const updated = await this.db.updateUserNama(userId, trimmed);
    if (!updated) {
      throw new UnauthorizedException("Akun tidak ditemukan");
    }
    const rows = await this.db.progressRowsByUserId(userId);
    for (const row of rows) {
      const data = (row.data ?? {}) as Record<string, unknown>;
      if (data.name === trimmed) continue;
      await this.db.upsertProgress(userId, row.track, { ...data, name: trimmed });
    }
    await this.db.setLeaderboardNama(userId, trimmed);
    return toProfile(updated);
  }
}
