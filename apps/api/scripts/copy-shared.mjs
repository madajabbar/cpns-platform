/**
 * Salin shared/ (bank soal + floors + tracks) dari root repo ke
 * apps/api/shared agar ikut bundle Vercel Function lewat
 * includeFiles di vercel.json. Data ini SERVER-ONLY: hanya dibaca
 * API (questions.data.ts), tidak pernah diimpor web/client.
 * Sumber kebenaran tetap shared/ root.
 *
 * apps/api/shared juga ter-commit sebagai fallback: bila build
 * Vercel tidak menyertakan file di luar Root Directory (apps/api),
 * shared/ root tidak ada di build container dan salinan ter-commit
 * yang dipakai. Sinkronisasi salinan dengan shared/ root dijaga
 * test vercel-config.spec.ts (CI repo penuh), jangan edit manual.
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "..", "..", "shared");
const dest = join(here, "..", "shared");

if (!existsSync(join(src, "questions"))) {
  if (existsSync(join(dest, "questions"))) {
    console.log(
      `shared/ root tidak ada (${src}); memakai salinan ter-commit di ${dest}`,
    );
    process.exit(0);
  }
  console.error(`shared/questions tidak ditemukan di ${src} maupun ${dest}`);
  process.exit(1);
}
rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
console.log(`shared disalin ke ${dest}`);
