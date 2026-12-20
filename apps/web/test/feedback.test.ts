import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Feedback pengguna (IOFI-20261220-05): tombol Kirim Masukan di footer
// + profil, formulir kategori/pesan/kontak opsional, kirim ke
// POST /feedback dengan token bila login (tanpa login tetap boleh).
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const comp = read("components/FeedbackButton.tsx");
const footer = read("components/LegalFooter.tsx");
const profil = read("app/profil/page.tsx");
const pkg = read("package.json");

assert.ok(comp.includes("Kirim Masukan"), "tombol Kirim Masukan harus ada");
for (const label of ["Saran", "Bug", "Soal", "Lainnya"]) {
  assert.ok(comp.includes(`label: "${label}"`), `kategori ${label} harus ada`);
}
assert.ok(comp.includes("Kontak (opsional)"), "kontak opsional harus ada");
assert.ok(comp.includes('apiFetch("/feedback"'), "kirim ke POST /feedback");
assert.ok(comp.includes('method: "POST"'), "method POST");
assert.ok(comp.includes("token: getToken()"), "token login ikut bila ada");
assert.ok(comp.includes("maxLength={2000}"), "pesan dibatasi 2000");
assert.ok(footer.includes("FeedbackButton"), "footer memuat tombol masukan");
assert.ok(profil.includes('variant="profil"'), "profil memuat tombol masukan");
assert.ok(pkg.includes("test/feedback.test.ts"), "test feedback masuk rantai test web");

console.log("feedback.test: ALL PASS");
