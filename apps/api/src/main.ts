import { NestFactory } from "@nestjs/core";
import * as express from "express";
import { AppModule } from "./app.module";
import { DbService } from "./db";

const CORS_ORIGINS = [
  "https://akusedang.online",
  "https://www.akusedang.online",
  "http://localhost:3000",
  "https://journeyofvidya.akusedang.online",
];

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Callback Duitku dikirim sebagai application/x-www-form-urlencoded.
  // Pastikan parser urlencoded aktif eksplisit (bukan hanya bergantung default Nest).
  app.use(express.urlencoded({ extended: true }));

  app.enableCors({
    origin: CORS_ORIGINS,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
  });

  // Migrasi idempoten jalan saat startup (pola: jalan saat deploy/startup).
  const db = app.get(DbService);
  await db.runMigrations();

  const port = Number(process.env.API_PORT ?? 3001);
  await app.listen(port);
  console.log(`API listening on http://localhost:${port}`);
}

void bootstrap();
