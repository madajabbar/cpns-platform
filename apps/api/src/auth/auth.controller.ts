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

@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post("register")
  register(
    @Body() body: { email?: string; password?: string; nama?: string; jenjang?: string; prodi_id?: string },
  ) {
    return this.auth.register(body);
  }

  @Post("login")
  @HttpCode(200)
  login(@Body() body: { email?: string; password?: string }) {
    return this.auth.login(body);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Req() req: Request & { user: JwtPayload }): Promise<PublicUser> {
    return this.auth.me(req.user.sub);
  }
}
