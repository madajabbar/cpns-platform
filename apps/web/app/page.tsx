import type { Metadata } from "next";
import LandingClient from "@/components/LandingClient";
import { PRODUCT_NAME } from "@/lib/brand";
import { SITE_URL, getMetaSeo } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: "The Journey of Vidya — Belajar CPNS & UTBK Sambil Berpetualang",
  },
  description:
    "Platform belajar sambil berpetualang bergaya JRPG: latihan soal SKD CPNS (TWK, TIU, TKP), try out 110 soal, pemetaan formasi, dan latihan UTBK-SNBT 7 subtes dengan simulasi 155 soal. Gratis untuk memulai.",
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: "The Journey of Vidya — Belajar CPNS & UTBK Sambil Berpetualang",
    description:
      "Satu akun, satu karakter, banyak dunia belajar. Latihan CPNS (SKD, formasi) & UTBK-SNBT (7 subtes, simulasi 155 soal) bergaya JRPG.",
    url: SITE_URL,
    type: "website",
    images: [
      {
        url: "/art/battle-tiu-golem.jpg",
        width: 1200,
        height: 630,
        alt: "Ilustrasi battle JRPG — Golem Deret TIU",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Journey of Vidya — Belajar CPNS & UTBK Sambil Berpetualang",
    description: "Satu akun, satu karakter, banyak dunia belajar. Latihan CPNS & UTBK-SNBT bergaya JRPG.",
  },
};

export default function LandingPage() {
  const meta = getMetaSeo();
  const faq = [
    {
      q: "Apa itu The Journey of Vidya?",
      a: "Platform belajar sambil berpetualang bergaya JRPG. Satu akun dan satu karakter untuk banyak dunia belajar — termasuk latihan soal SKD CPNS (TWK, TIU, TKP) dan latihan UTBK-SNBT, plus pemetaan formasi CPNS 2026 dari data resmi SSCASN.",
    },
    {
      q: "Apakah ini situs resmi BKN?",
      a: `Bukan. ${PRODUCT_NAME} bukan situs resmi BKN. Pendaftaran CPNS hanya dilakukan di situs resmi sscasn.bkn.go.id. Kami hanya menyediakan alat latihan dan pemetaan.`,
    },
    {
      q: "Apa itu dunia UTBK-SNBT?",
      a: "Dunia UTBK-SNBT adalah mode belajar kedua di platform, menampilkan 7 subtes resmi (PU, PPU, PBM, PK, PM, LBI, LBIng) dan simulasi UTBK penuh 155 soal. Satu akun yang sama dipakai untuk semua dunia.",
    },
    {
      q: "Berapa biaya untuk memulai?",
      a: "Gratis. Seluruh fitur latihan dan matcher formasi dapat diakses tanpa biaya. Terdapat paket Premium opsional untuk latihan tanpa batas dan try out tambahan.",
    },
    {
      q: "Data formasi dari tahun berapa?",
      a: `Data formasi yang kami petakan adalah formasi CPNS tahun 2026 dari API resmi SSCASN (pemetaan, ${meta.totalRows} baris dari ${meta.instansiCount} instansi), diambil pada ${meta.fetched_at}. Bukan situs resmi BKN; pendaftaran hanya di sscasn.bkn.go.id.`,
    },
    {
      q: "Apakah progres latihan saya tersimpan?",
      a: "Ya. Jika kamu membuat akun, progres, streak, dan papan peringkatmu tersimpan di server. Sandi lokal juga tetap dimigrasikan saat login pertama.",
    },
  ];

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: PRODUCT_NAME,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        description: metaOpenGraphDesc(meta),
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
        publisher: { "@type": "Organization", name: PRODUCT_NAME },
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <LandingClient />
    </>
  );
}

function metaOpenGraphDesc(meta: { totalRows: number; instansiCount: number }) {
  return `Platform belajar sambil berpetualang bergaya JRPG: latihan SKD CPNS plus pemetaan formasi 2026 (${meta.totalRows} baris, ${meta.instansiCount} instansi) dan latihan UTBK-SNBT. Gratis untuk memulai.`;
}
