import { NestFactory } from "@nestjs/core";
import { ExpressAdapter } from "@nestjs/platform-express";
import express from "express";
import type { INestApplication } from "@nestjs/common";
import { AppModule } from "./app.module";
import { corsOrigins } from "./config";

/**
 * Pembuatan aplikasi Nest bersama untuk dua jalur:
 * - API lama (main.ts): listen port, migrasi startup seperti semula.
 * - Vercel Function (serverless.ts): tanpa listen, tanpa migrasi
 *   startup, prefix "api" agar cocok dengan entry function
 *   apps/api/api/index.js + rewrites vercel.json (rute publik /api/...).
 * CORS berasal dari env CORS_ORIGINS (fallback daftar lama).
 */
export async function createApp(opts: {
  globalPrefix?: string;
} = {}): Promise<{ app: INestApplication; server: express.Express }> {
  const server = express();
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server), {
    logger: ["error", "warn"],
  });

  // Callback Duitku dikirim sebagai application/x-www-form-urlencoded.
  app.use(express.urlencoded({ extended: true }));

  app.enableCors({
    origin: corsOrigins(),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
  });

  if (opts.globalPrefix) app.setGlobalPrefix(opts.globalPrefix);
  await app.init();
  return { app, server };
}
