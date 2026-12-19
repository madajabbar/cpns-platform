/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Formasi (irisan 2 migrasi Vercel+Neon): data JSON dibaca dari disk
  // saat runtime oleh /api/formasi-match (lihat lib/formasi-server.ts).
  // Jalur file dibangun dinamis (process.cwd()/data/...), jadi nyatakan
  // eksplisit agar file tracing Vercel selalu menyertakannya di bundle
  // function — jangan bergantung pada tebakan tracer.
  outputFileTracingIncludes: {
    "/api/formasi-match": [
      "./data/formasi_2026_seed.json",
      "./data/jurusan_taxonomy.json",
    ],
  },
};

export default nextConfig;
