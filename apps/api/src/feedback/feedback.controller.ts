import { Body, Controller, Post, Req } from "@nestjs/common";
import { Request } from "express";
import * as jwt from "jsonwebtoken";
import { clientIp } from "../auth/auth.controller";
import type { JwtPayload } from "../auth/jwt.guard";
import { appConfig } from "../config";
import { DbService } from "../db";
import { FeedbackInput, FeedbackService } from "./feedback.service";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Controller("feedback")
export class FeedbackController {
  constructor(
    private feedback: FeedbackService,
    private db: DbService,
  ) {}

  /**
   * POST /feedback — boleh tanpa login (IOFI-20261220-05).
   * Bila ada token Bearer valid milik user yang masih ada, masukan
   * dikaitkan ke user_id; token tidak valid/kedaluwarsa diperlakukan
   * sebagai anonim agar masukan tidak hilang.
   */
  @Post()
  async create(@Body() body: FeedbackInput, @Req() req: Request) {
    const userId = await this.optionalUserId(req);
    return this.feedback.submit(body, clientIp(req), userId);
  }

  private async optionalUserId(req: Request): Promise<string | null> {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) return null;
    try {
      const payload = jwt.verify(
        auth.slice(7),
        appConfig().jwtSecret,
      ) as JwtPayload;
      if (!payload.sub || !UUID_RE.test(payload.sub)) return null;
      const user = await this.db.userById(payload.sub);
      return user ? user.id : null;
    } catch {
      return null;
    }
  }
}
