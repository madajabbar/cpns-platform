import { Module } from "@nestjs/common";
import { LeaderboardController } from "./leaderboard.controller";
import { MeLeaderboardController } from "./me-leaderboard.controller";
import { LeaderboardService } from "./leaderboard.service";

@Module({
  controllers: [LeaderboardController, MeLeaderboardController],
  providers: [LeaderboardService],
  exports: [LeaderboardService],
})
export class LeaderboardModule {}
