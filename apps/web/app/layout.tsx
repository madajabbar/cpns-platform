import type { Metadata } from "next";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "@/lib/brand";
import { SITE_URL } from "@/lib/seo";
import SoundControls from "@/components/SoundControls";
import { Analytics } from "@vercel/analytics/react";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: PRODUCT_NAME,
    template: `%s · ${PRODUCT_NAME}`,
  },
  description: PRODUCT_TAGLINE,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    siteName: PRODUCT_NAME,
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/art/battle-tiu-golem.jpg",
        width: 1200,
        height: 630,
        alt: `Ilustrasi battle ${PRODUCT_NAME}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PRODUCT_NAME,
    description: PRODUCT_TAGLINE,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3076536281094521"
          crossOrigin="anonymous"
        />
      </head>
      <body style={{ margin: 0 }}>
        {children}
        <SoundControls />
        <Analytics />
      </body>
    </html>
  );
}
