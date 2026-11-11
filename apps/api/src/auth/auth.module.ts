import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { GoogleSsoController } from "./google-sso.controller";
import { GoogleAuthService } from "./google-sso.service";
import { GoogleGateway } from "./google-gateway";
import { JwtAuthGuard } from "./jwt.guard";
import { ProfileController } from "./profile.controller";
import { RateLimitMiddleware } from "./rate-limit.middleware";
import { ValkeyTokenStore } from "../store/token-store";

@Module({
  controllers: [AuthController, GoogleSsoController, ProfileController],
  providers: [AuthService, JwtAuthGuard, GoogleAuthService, GoogleGateway, ValkeyTokenStore],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RateLimitMiddleware).forRoutes("auth");
  }
}
