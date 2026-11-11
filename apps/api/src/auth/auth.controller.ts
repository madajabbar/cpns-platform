import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { AuthService, PublicUser } from "./auth.service";
import { JwtAuthGuard, JwtPayload } from "./jwt.guard";

export function clientIp(req: Request): string {
  return (
    (req as { ip?: string }).ip ||
    req.socket.remoteAddress ||
    (req.headers["x-forwarded-for"] as string) ||
    "unknown"
  );
}

@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post("register")
  register(
    @Body()
    body: {
      email?: string;
      password?: string;
      nama?: string;
      jenjang?: string;
      prodi_id?: string;
      turnstileToken?: string;
    },
    @Req() req: Request,
  ) {
    return this.auth.register(body, clientIp(req));
  }

  @Post("login")
  @HttpCode(200)
  login(@Body() body: { email?: string; password?: string }, @Req() req: Request) {
    return this.auth.login(body, clientIp(req));
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Req() req: Request & { user: JwtPayload }): Promise<PublicUser> {
    return this.auth.me(req.user.sub);
  }
}
