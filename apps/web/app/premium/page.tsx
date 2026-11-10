import type { Metadata } from "next";
import PremiumPage from "../../components/PremiumPage";
import { PRODUCT_NAME } from "../../lib/brand";

export const metadata: Metadata = {
  title: `Premium · ${PRODUCT_NAME}`,
  description:
    "Buka latihan penuh menuju NIP: try out tambahan, drill tanpa batas, dan pembahasan lengkap. Aku SANG CPNS.",
};

export default function Page() {
  return <PremiumPage />;
}
