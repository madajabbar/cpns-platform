import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt.guard";
import { LeaderboardService, LeaderboardView } from "./leaderboard.service";

@Controller("me/leaderboard")
@UseGuards(JwtAuthGuard)
export class MeLeaderboardController {
  constructor(private lb: LeaderboardService) {}

  @Get()
  mine(@Req() req: Request & { user: JwtPayload }): Promise<LeaderboardView | null> {
    return this.lb.mine(req.user.sub);
  }

  @Patch()
  set(
    @Req() req: Request & { user: JwtPayload },
    @Body() body: { visible?: unknown },
  ): Promise<LeaderboardView | null> {
    if (typeof body?.visible !== "boolean") {
      throw new BadRequestException("visible wajib boolean");
    }
    return this.lb.setVisible(req.user.sub, body.visible);
  }
}
