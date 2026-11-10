import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt.guard";
import { PaymentsService } from "./payments.service";

@Controller()
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Post("payments/checkout")
  @UseGuards(JwtAuthGuard)
  checkout(
    @Req() req: Request & { user: JwtPayload },
    @Body() body: { email?: string },
  ) {
    const email = body.email?.trim() || req.user.email;
    return this.payments.checkout(req.user.sub, email);
  }

  /** Endpoint publik untuk callback Duitku (x-www-form-urlencoded). */
  @Post("payments/callback")
  callback(@Body() body: Record<string, unknown>) {
    return this.payments.handleCallback(body ?? {});
  }

  @Get("me/entitlements")
  @UseGuards(JwtAuthGuard)
  entitlements(@Req() req: Request & { user: JwtPayload }) {
    return this.payments.entitlementsForUser(req.user.sub);
  }

  /** Hadiah tonton-selesai iklan (v1: untuk jalur iklan simulasi). */
  @Post("me/entitlements/rewarded-ad")
  @UseGuards(JwtAuthGuard)
  rewardedAd(@Req() req: Request & { user: JwtPayload }) {
    return this.payments.grantRewardedAd(req.user.sub);
  }
}
