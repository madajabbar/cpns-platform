import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { GoogleSsoController } from "./google-sso.controller";
import { GoogleAuthService } from "./google-sso.service";
import { GoogleGateway } from "./google-gateway";
import { JwtAuthGuard } from "./jwt.guard";
import { ProfileController } from "./profile.controller";
import { AuthRateLimiter, RATE_STORE } from "./auth-rate-limiter";
import { TurnstileClient } from "./turnstile.client";
import { DbService } from "../db";
import {
  createEphemeralStore,
  EPHEMERAL_STORE,
  TOKEN_STORE,
} from "../store/ephemeral-store";

@Module({
  controllers: [AuthController, GoogleSsoController, ProfileController],
  providers: [
    AuthService,
    JwtAuthGuard,
    GoogleAuthService,
    GoogleGateway,
    TurnstileClient,
    AuthRateLimiter,
    // Satu backend ephemeral (Postgres TTL / Upstash REST / Valkey)
    // dipilih dari env, dipakai bersama token OAuth + rate-limit.
    {
      provide: EPHEMERAL_STORE,
      useFactory: (db: DbService) => createEphemeralStore(db),
      inject: [DbService],
    },
    { provide: TOKEN_STORE, useExisting: EPHEMERAL_STORE },
    { provide: RATE_STORE, useExisting: EPHEMERAL_STORE },
  ],
})
export class AuthModule {}
