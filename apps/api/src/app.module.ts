import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { DbModule } from "./db.module";
import { HealthController } from "./health.controller";
import { LeaderboardModule } from "./leaderboard/leaderboard.module";
import { ProgressModule } from "./progress/progress.module";
import { TrackerModule } from "./tracker/tracker.module";

@Module({
  imports: [DbModule, AuthModule, ProgressModule, TrackerModule, LeaderboardModule],
  controllers: [HealthController],
})
export class AppModule {}
