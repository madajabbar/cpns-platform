import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";

/**
 * Pengunci konfigurasi deploy vidya-api (IOFI-20261220-01).
 * Deployment production pertama ERROR sesudah tahap install;
 * log penuh tidak terjangkau dari server (Vercel CLI logged out),
 * jadi konfigurasi dibuat tahan terhadap penyebab yang terbukti
 * bisa menggagalkan build di lingkungan Vercel:
 * - NODE_ENV=production membuat npm melewatkan devDependencies,
 *   padahal build butuh typescript (devDependency) -> tsc not found.
 *   installCommand wajib --include=dev.
 * - Pola functions "api/[...path].js" adalah glob; kurung siku
 *   dibaca sebagai character class sehingga pola bisa tidak
 *   cocok dengan function catch-all. Pakai "api/**\/*.js".
 * - Node dipin 24.x (sama dengan CI + server) lewat engines,
 *   bukan default project yang bisa lebih baru dari yang teruji.
 */
describe("konfigurasi vercel vidya-api", () => {
  const root = path.join(__dirname, "..");
  const vercel = JSON.parse(
    fs.readFileSync(path.join(root, "vercel.json"), "utf8"),
  );
  const pkg = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  );

  it("installCommand memasang devDependencies (typescript untuk build)", () => {
    expect(vercel.installCommand).toContain("--include=dev");
    expect(pkg.devDependencies.typescript).toBeDefined();
  });

  it("buildCommand mengompilasi lalu menyalin shared server-only", () => {
    expect(vercel.buildCommand).toContain("npm run build");
    expect(vercel.buildCommand).toContain("copy-shared.mjs");
  });

  it("pola functions glob aman dan includeFiles shared", () => {
    const patterns = Object.keys(vercel.functions);
    expect(patterns).toEqual(["api/**/*.js"]);
    expect(vercel.functions["api/**/*.js"].includeFiles).toBe("shared/**");
    expect(
      fs.existsSync(path.join(root, "api", "[...path].js")),
    ).toBe(true);
  });

  it("node dipin 24.x lewat engines", () => {
    expect(pkg.engines?.node).toBe("24.x");
  });

  it("outputDirectory public ada (API-only, bukan output root repo)", () => {
    expect(vercel.outputDirectory).toBe("public");
    expect(fs.existsSync(path.join(root, "public", "index.html"))).toBe(true);
  });

  it("salinan ter-commit apps/api/shared sinkron dengan shared/ root", () => {
    const srcRoot = path.join(root, "..", "..", "shared");
    if (!fs.existsSync(path.join(srcRoot, "questions"))) return; // build terisolasi
    const daftar = (dir: string, base = dir): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory()
          ? daftar(path.join(dir, e.name), base)
          : [path.relative(base, path.join(dir, e.name))],
      );
    const hash = (f: string) =>
      crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
    const files = daftar(srcRoot).sort();
    expect(daftar(path.join(root, "shared")).sort()).toEqual(files);
    for (const f of files) {
      expect(hash(path.join(root, "shared", f))).toBe(
        hash(path.join(srcRoot, f)),
      );
    }
  });
});
