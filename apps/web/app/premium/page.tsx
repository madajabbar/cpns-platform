import type { Metadata } from "next";
import PremiumPage from "../../components/PremiumPage";
import { SITE_URL } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Premium",
  description:
    "Premium membuka try out tambahan, drill tanpa batas, dan pembahasan lengkap untuk dunia CPNS & UTBK — bebas iklan.",
  alternates: { canonical: `${SITE_URL}/premium` },
};

export default function Page() {
  return <PremiumPage />;
}
