import { Controller, Get, Query } from "@nestjs/common";
import { LeaderboardService, LeaderboardView } from "./leaderboard.service";

@Controller("leaderboard")
export class LeaderboardController {
  constructor(private lb: LeaderboardService) {}

  @Get()
  list(@Query("limit") limit?: string, @Query("track") track?: string): Promise<LeaderboardView[]> {
    const n = Math.min(Math.max(Number.parseInt(limit ?? "", 10) || 50, 1), 200);
    return this.lb.list(n, track);
  }
}
