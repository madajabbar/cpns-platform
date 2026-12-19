/**
 * Entry Vercel Function tunggal untuk API NestJS (IOFI-20261220-02).
 * Routing eksplisit di vercel.json rewrites: /api/:path* dan prefix
 * bare (auth|battle|health|leaderboard|me|payments) -> /api/index.js;
 * jangan kembali ke catch-all [...path].js tanpa rewrite (route
 * /api, /health, /auth/* tidak terpetakan dan 404 di routing layer).
 * Root Directory project Vercel API = apps/api; buildCommand di
 * vercel.json mengompilasi TypeScript (dist/) dan menyalin shared/
 * (bank soal server-only) ke apps/api/shared agar ikut ter-trace
 * lewat includeFiles. Handler di-cache di dist/serverless.js.
 */
module.exports = require("../dist/serverless").default;
