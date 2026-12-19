import type { Metadata } from "next";
import DuniaClient from "@/components/DuniaClient";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pilih Duniamu — Peta Nusantara",
  description:
    "Dua dunia sudah terbuka dan gratis semuanya: CPNS dan UTBK-SNBT. PPPK dan Tes Bahasa Inggris sedang disiapkan Kak Nara — ditandai Segera Hadir.",
  alternates: { canonical: `${SITE_URL}/dunia` },
  openGraph: {
    title: "Pilih Duniamu",
    description: "Dua dunia sudah terbuka dan gratis semuanya.",
    url: `${SITE_URL}/dunia`,
    type: "website",
    images: [
      {
        url: "/art/battle-tiu-golem.jpg",
        width: 1200,
        height: 630,
        alt: "Pilih Duniamu — Peta Nusantara",
      },
    ],
  },
  robots: { index: true, follow: true },
};

export default function DuniaPage() {
  return <DuniaClient />;
}
