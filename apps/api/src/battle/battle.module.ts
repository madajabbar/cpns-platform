import { Module } from "@nestjs/common";
import { DbModule } from "../db.module";
import { PaymentsModule } from "../payments/payments.module";
import { BattleController } from "./battle.controller";
import { BattleService } from "./battle.service";

@Module({
  imports: [DbModule, PaymentsModule],
  controllers: [BattleController],
  providers: [BattleService],
})
export class BattleModule {}
