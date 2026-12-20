import { Module } from "@nestjs/common";
import { DbService } from "../db";
import { createEphemeralStore } from "../store/ephemeral-store";
import { FeedbackController } from "./feedback.controller";
import { FEEDBACK_RATE_STORE, FeedbackService } from "./feedback.service";

@Module({
  controllers: [FeedbackController],
  providers: [
    FeedbackService,
    {
      provide: FEEDBACK_RATE_STORE,
      useFactory: (db: DbService) => createEphemeralStore(db),
      inject: [DbService],
    },
  ],
})
export class FeedbackModule {}
