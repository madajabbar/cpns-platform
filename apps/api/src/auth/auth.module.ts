import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { GoogleSsoController } from "./google-sso.controller";
import { GoogleAuthService } from "./google-sso.service";
import { GoogleGateway } from "./google-gateway";
import { JwtAuthGuard } from "./jwt.guard";
import { ProfileController } from "./profile.controller";
import {
  AuthRateLimiter,
  RATE_STORE,
  ValkeyRateStore,
} from "./auth-rate-limiter";
import { TurnstileClient } from "./turnstile.client";
import { ValkeyTokenStore } from "../store/token-store";

@Module({
  controllers: [AuthController, GoogleSsoController, ProfileController],
  providers: [
    AuthService,
    JwtAuthGuard,
    GoogleAuthService,
    GoogleGateway,
    ValkeyTokenStore,
    TurnstileClient,
    AuthRateLimiter,
    { provide: RATE_STORE, useClass: ValkeyRateStore },
  ],
})
export class AuthModule {}
