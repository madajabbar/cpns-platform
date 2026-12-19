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
  // Irisan 3: API NestJS sebagai Vercel Function di project API
  // terpisah, diakses satu domain lewat rewrite /api/:path* ->
  // <VIDYA_API_UPSTREAM>/api/:path*. Hanya aktif bila env server
  // VIDYA_API_UPSTREAM diisi (mis. https://<project-api>.vercel.app);
  // tanpa env, perilaku web tidak berubah (API lama via
  // NEXT_PUBLIC_API_URL). Route filesystem web (/api/formasi-match)
  // tetap menang atas rewrite ini (afterFiles). Bank soal
  // shared/questions TIDAK pernah masuk bundle web: hanya dibaca
  // function API di project sebelah.
  async rewrites() {
    const upstream = process.env.VIDYA_API_UPSTREAM?.replace(/\/$/, "");
    if (!upstream) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${upstream}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
