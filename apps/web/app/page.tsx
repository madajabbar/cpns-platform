import type { Metadata } from "next";
import LandingClient from "@/components/LandingClient";
import { PRODUCT_NAME } from "@/lib/brand";
import { SITE_URL, getMetaSeo } from "@/lib/seo";

export const metadata: Metadata = {
  title: PRODUCT_NAME,
  description:
    "Latihan soal SKD CPNS bergaya JRPG: TWK, TIU, TKP, try out 110 soal, dan pemetaan formasi CPNS 2024 dari 4 instansi. Gratis untuk memulai.",
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: PRODUCT_NAME,
    description:
      "Lolos CPNS, rasanya seperti menamatkan JRPG. Latihan SKD gratis + pemetaan formasi 2024.",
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
    title: PRODUCT_NAME,
    description: "Lolos CPNS, rasanya seperti menamatkan JRPG. Latihan SKD gratis.",
  },
};

export default function LandingPage() {
  const meta = getMetaSeo();
  const faq = [
    {
      q: "Apa itu The Journey of Vidya?",
      a: "Platform latihan soal SKD CPNS bergaya JRPG. Kamu berlatih TWK, TIU, dan TKP melalui battle, plus pemetaan formasi CPNS 2024 dari data resmi 4 instansi.",
    },
    {
      q: "Apakah ini situs resmi BKN?",
      a: `Bukan. ${PRODUCT_NAME} bukan situs resmi BKN. Pendaftaran CPNS hanya dilakukan di situs resmi sscasn.bkn.go.id. Kami hanya menyediakan alat latihan dan pemetaan.`,
    },
    {
      q: "Berapa biaya untuk memulai?",
      a: "Gratis. Seluruh fitur latihan dan matcher formasi dapat diakses tanpa biaya. Terdapat paket Premium opsional untuk latihan tanpa batas dan try out tambahan.",
    },
    {
      q: "Data formasi dari tahun berapa?",
      a: `Data formasi yang kami petakan adalah formasi CPNS tahun 2024 (pemetaan awal, ${meta.totalRows} baris dari 4 instansi), bukan formasi tahun berjalan.`,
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
  return `Platform latihan SKD CPNS bergaya JRPG plus pemetaan formasi CPNS 2024 (${meta.totalRows} baris, ${meta.instansiCount} instansi). Gratis untuk memulai.`;
}
