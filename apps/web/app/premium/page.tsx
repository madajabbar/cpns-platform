import type { Metadata } from "next";
import PremiumPage from "../../components/PremiumPage";
import { SITE_URL } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Semua Gratis",
  description:
    "The Journey of Vidya gratis sepenuhnya: seluruh level, try out, pembahasan, dan fitur terbuka untuk semua akun, tanpa langganan.",
  alternates: { canonical: `${SITE_URL}/premium` },
};

export default function Page() {
  return <PremiumPage />;
}
