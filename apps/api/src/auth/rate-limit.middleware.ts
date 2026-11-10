import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

const LIMIT = 30;
const WINDOW_MS = 60_000;

interface Hit {
  count: number;
  start: number;
}

/** Throttle kasar per-IP (sliding fixed window) untuk /auth/*. */
@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private hits = new Map<string, Hit>();

  use(req: Request, res: Response, next: NextFunction): void {
    const ip =
      req.ip ||
      req.socket.remoteAddress ||
      (req.headers["x-forwarded-for"] as string) ||
      "unknown";
    const now = Date.now();
    let h = this.hits.get(ip);
    if (!h || now - h.start > WINDOW_MS) {
      h = { count: 0, start: now };
      this.hits.set(ip, h);
    }
    h.count += 1;
    if (h.count > LIMIT) {
      res.status(429).json({
        statusCode: 429,
        message: "Terlalu banyak permintaan. Coba lagi nanti.",
      });
      return;
    }
    next();
  }
}
