/**
 * Salin shared/ (bank soal + floors + tracks) dari root repo ke
 * apps/api/shared agar ikut bundle Vercel Function lewat
 * includeFiles di vercel.json. Data ini SERVER-ONLY: hanya dibaca
 * API (questions.data.ts), tidak pernah diimpor web/client.
 * Hasil salinan di-gitignore; sumber kebenaran tetap shared/ root.
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "..", "..", "shared");
const dest = join(here, "..", "shared");

if (!existsSync(join(src, "questions"))) {
  console.error(`shared/questions tidak ditemukan di ${src}`);
  process.exit(1);
}
rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
console.log(`shared disalin ke ${dest}`);
