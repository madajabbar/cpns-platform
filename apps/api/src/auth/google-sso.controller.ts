import { Body, Controller, Get, HttpCode, Post, Query, Res } from "@nestjs/common";
import { Response } from "express";
import { GoogleAuthService } from "./google-sso.service";

@Controller("auth")
export class GoogleSsoController {
  constructor(private google: GoogleAuthService) {}

  @Get("google")
  async redirectToGoogle(@Res() res: Response): Promise<void> {
    const url = await this.google.authUrl();
    res.setHeader("Location", url);
    res.status(302).send();
  }

  @Get("google/callback")
  async callback(
    @Query("code") code: string,
    @Query("state") state: string,
    @Res() res: Response,
  ): Promise<void> {
    const url = await this.google.callback(code, state);
    res.setHeader("Location", url);
    res.status(302).send();
  }

  @Post("google/exchange")
  @HttpCode(200)
  exchange(@Body() body: { code?: string }) {
    return this.google.exchange(body.code);
  }
}
