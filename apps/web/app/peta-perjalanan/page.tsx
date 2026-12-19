import type { Metadata } from "next";
import PetaClient from "@/components/PetaClient";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Peta Perjalanan — Peta Nusantara",
  description:
    "Rute belajarmu di Peta Nusantara: tujuh simpul dari Pelabuhan Awal, Hutan Wawasan (TWK), Pegunungan Logika (TIU), Pasar Karakter (TKP), Jembatan SKD, hingga Gerbang Bos Try Out dan Kota Formasi Impian.",
  alternates: { canonical: `${SITE_URL}/peta-perjalanan` },
  openGraph: {
    title: "Peta Perjalanan",
    description: "Tujuh simpul rute belajarmu menuju NIP.",
    url: `${SITE_URL}/peta-perjalanan`,
    type: "website",
    images: [
      {
        url: "/art/battle-tiu-golem.jpg",
        width: 1200,
        height: 630,
        alt: "Peta Perjalanan — Peta Nusantara",
      },
    ],
  },
  robots: { index: true, follow: true },
};

export default function PetaPage() {
  return <PetaClient />;
}
