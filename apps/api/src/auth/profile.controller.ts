import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard, JwtPayload } from "./jwt.guard";
import { AuthService, ProfileView } from "./auth.service";

/**
 * Profil akun (JWT). GET /me/profile -> identitas + metode masuk (email/Google).
 * PATCH /me/profile {nama} -> ganti nama tampilan (tervalidasi, terikat JWT).
 * Additif terhadap /auth/me; tidak mengubah skema/respons endpoint lama.
 */
@Controller("me/profile")
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private auth: AuthService) {}

  @Get()
  get(@Req() req: Request & { user: JwtPayload }): Promise<ProfileView> {
    return this.auth.profile(req.user.sub);
  }

  @Patch()
  update(
    @Req() req: Request & { user: JwtPayload },
    @Body() body: { nama?: unknown },
  ): Promise<ProfileView> {
    return this.auth.updateNama(req.user.sub, body?.nama);
  }
}
