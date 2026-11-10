import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import * as jwt from "jsonwebtoken";
import { appConfig } from "../config";

export interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const auth: string | undefined = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
      throw new UnauthorizedException("Token tidak ditemukan");
    }
    const token = auth.slice(7);
    try {
      const payload = jwt.verify(token, appConfig().jwtSecret) as JwtPayload;
      req.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException("Token tidak valid atau kedaluwarsa");
    }
  }
}
