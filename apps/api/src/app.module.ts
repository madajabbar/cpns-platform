import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { BattleModule } from "./battle/battle.module";
import { DbModule } from "./db.module";
import { FeedbackModule } from "./feedback/feedback.module";
import { HealthController } from "./health.controller";
import { LeaderboardModule } from "./leaderboard/leaderboard.module";
import { PaymentsModule } from "./payments/payments.module";
import { ProgressModule } from "./progress/progress.module";
import { TrackerModule } from "./tracker/tracker.module";

@Module({
  imports: [
    DbModule,
    AuthModule,
    ProgressModule,
    TrackerModule,
    LeaderboardModule,
    PaymentsModule,
    BattleModule,
    FeedbackModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
