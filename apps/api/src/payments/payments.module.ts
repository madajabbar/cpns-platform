import { Module } from "@nestjs/common";
import { paymentConfig } from "../config";
import { DuitkuClient } from "./duitku.client";
import { PaymentsController } from "./payments.controller";
import { PaymentsService } from "./payments.service";

@Module({
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    DuitkuClient,
    { provide: "PAYMENT_CONFIG", useFactory: () => paymentConfig() },
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}
