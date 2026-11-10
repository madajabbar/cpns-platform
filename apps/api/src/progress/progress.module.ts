import { Module } from "@nestjs/common";
import { LeaderboardModule } from "../leaderboard/leaderboard.module";
import { ProgressController } from "./progress.controller";
import { ProgressService } from "./progress.service";

@Module({
  imports: [LeaderboardModule],
  controllers: [ProgressController],
  providers: [ProgressService],
})
export class ProgressModule {}
