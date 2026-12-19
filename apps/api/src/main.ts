import { createApp } from "./app.factory";
import { DbService } from "./db";

/**
 * API lama di server boss — tetap hidup sebagai fallback sampai
 * cutover serverless dinyatakan aman (irisan 5). Perilaku tidak
 * berubah: migrasi idempoten saat startup, listen API_PORT.
 * RUN_MIGRATIONS_ON_STARTUP=false mematikan migrasi startup bila
 * skema sudah dikelola CLI migrasi (mis. menunjuk Neon).
 */
async function bootstrap() {
  const { app } = await createApp();

  if (process.env.RUN_MIGRATIONS_ON_STARTUP !== "false") {
    const db = app.get(DbService);
    await db.runMigrations();
  }

  const port = Number(process.env.API_PORT ?? 3001);
  await app.listen(port);
  console.log(`API listening on http://localhost:${port}`);
}

void bootstrap();
