import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { appConfig } from "../config";
import { DbService, UserRow } from "../db";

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

export function sign(user: UserRow): string {
  return jwt.sign(
    { sub: user.id, email: user.email },
    appConfig().jwtSecret,
    { expiresIn: "7d" },
  );
}

@Injectable()
export class AuthService {
  constructor(private db: DbService) {}

  async register(body: {
    email?: string;
    password?: string;
    nama?: string;
    jenjang?: string;
    prodi_id?: string;
  }): Promise<AuthResult> {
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

  async login(body: { email?: string; password?: string }): Promise<AuthResult> {
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const user = await this.db.userByEmail(email);
    if (!user) {
      throw new UnauthorizedException("Email atau password salah");
    }
    if (user.google_sub && !user.password_hash) {
      throw new UnauthorizedException("Akun ini memakai Login Google");
    }
    const hash = user.password_hash;
    if (!hash) {
      throw new UnauthorizedException("Email atau password salah");
    }
    if (!(await bcrypt.compare(password, hash))) {
      throw new UnauthorizedException("Email atau password salah");
    }
    return { token: sign(user), user: toPublic(user) };
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.db.userById(userId);
    if (!user) {
      throw new UnauthorizedException("Akun tidak ditemukan");
    }
    return toPublic(user);
  }
}
