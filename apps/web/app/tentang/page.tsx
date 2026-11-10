import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout, { LegalH2, LegalP } from "@/components/LegalLayout";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "@/lib/brand";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Tentang",
  description: `Tentang ${PRODUCT_NAME}: platform latihan soal SKD CPNS bergaya JRPG buatan developer independen Indonesia. ${PRODUCT_TAGLINE}.`,
  alternates: { canonical: `${SITE_URL}/tentang` },
};

export default function TentangPage() {
  const link = { color: "#b6892f", fontWeight: 600, textDecoration: "none" };
  return (
    <LegalLayout title="Tentang" updated="10 November 2026">
      <LegalH2>Apa itu {PRODUCT_NAME}?</LegalH2>
      <LegalP>
        {PRODUCT_NAME} adalah platform latihan soal SKD CPNS yang dikemas sebagai permainan
        JRPG. Kamu berlatih TWK, TIU, dan TKP melalui battle, menaklukkan bos try out,
        dan mencocokkan jurusanmu dengan data formasi.
      </LegalP>

      <LegalH2>Cara Kerja</LegalH2>
      <LegalP>
        Pilih formasi dari data resmi, berlatih di tiga menara SKD (TWK, TIU, TKP), dan
        taklukkan bos try out 110 soal. Progres tersimpan, dan peta formasi membantumu
        melihat peluang secara heuristik.
      </LegalP>

      <LegalH2>Siapa Pembuatnya?</LegalH2>
      <LegalP>
        {PRODUCT_NAME} dibuat oleh <strong>developer independen Indonesia</strong> — bukan
        oleh pemerintah atau instansi apa pun. Produk ini lahir untuk membantu latihan
        yang lebih menyenangkan dan gratis untuk memulai.
      </LegalP>

      <LegalH2>Jelajahi</LegalH2>
      <LegalP>
        Lihat <Link href="/formasi" style={link}>peta formasi</Link> dan kenali jalur{" "}
        <Link href="/premium" style={link}>Premium</Link> untuk fitur tambahan.
      </LegalP>
    </LegalLayout>
  );
}
