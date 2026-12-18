import type { Metadata } from "next";
import LegalLayout, { LegalH2, LegalP, LegalUl, LegalLi } from "@/components/LegalLayout";
import { PRODUCT_NAME } from "@/lib/brand";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Ketentuan Layanan",
  description: `Ketentuan layanan ${PRODUCT_NAME}: platform latihan independen, bukan situs resmi BKN. Pendaftaran CPNS resmi hanya di sscasn.bkn.go.id.`,
  alternates: { canonical: `${SITE_URL}/ketentuan-layanan` },
};

export default function KetentuanLayananPage() {
  return (
    <LegalLayout title="Ketentuan Layanan" updated="10 November 2026">
      <LegalP>
        Dengan menggunakan <strong>{PRODUCT_NAME}</strong>, kamu menyetujui ketentuan berikut.
        Mohon baca dengan saksama.
      </LegalP>

      <LegalH2>Platform Latihan Independen</LegalH2>
      <LegalP>
        {PRODUCT_NAME} adalah platform latihan dan referensi independen. <strong>Ini BUKAN
        situs resmi BKN atau instansi pemerintah mana pun</strong>. Kami tidak terafiliasi
        dengan BKN atau pemerintah.
      </LegalP>

      <LegalH2>Data Formasi</LegalH2>
      <LegalP>
        Data formasi di platform ini bersumber dari pengumuman formasi CPNS tahun{" "}
        <strong>2026</strong> (API resmi SSCASN), digunakan untuk latihan dan referensi. Data ini{" "}
        <strong>bukan jaminan formasi tahun berjalan</strong>. Formasi resmi tahun berjalan
        hanya dapat diketahui dari pengumuman resmi.
      </LegalP>

      <LegalH2>Pendaftaran Resmi</LegalH2>
      <LegalP>
        Pendaftaran CPNS resmi hanya dilakukan di situs resmi{" "}
        <a href="https://sscasn.bkn.go.id" style={{ color: "#b6892f", fontWeight: 600 }}>
          sscasn.bkn.go.id
        </a>
        . Kami tidak menerima pendaftaran CPNS.
      </LegalP>

      <LegalH2>Skor Peluang</LegalH2>
      <LegalP>
        Skor peluang yang ditampilkan adalah <strong>estimasi heuristik</strong> berdasarkan
        data formasi, bukan jaminan kelulusan atau penerimaan. Hasil akhir tetap ditentukan
        oleh proses seleksi resmi.
      </LegalP>

      <LegalH2>Berlangganan Premium</LegalH2>
      <LegalP>
        Premium memberikan <strong>akses ke fitur tambahan per musim</strong>. Premium{" "}
        <strong>tidak menjanjikan kelulusan</strong> atau keberhasilan pendaftaran CPNS.
      </LegalP>

      <LegalH2>Aturan Akun</LegalH2>
      <LegalUl>
        <LegalLi>Kamu bertanggung jawab atas kerahasiaan kata sandi akunmu.</LegalLi>
        <LegalLi>Dilarang menyalahgunakan platform, termasuk mencoba mengganggu layanan.</LegalLi>
        <LegalLi>Kami dapat menangguhkan akun yang melanggar ketentuan ini.</LegalLi>
      </LegalUl>

      <LegalH2>Kontak</LegalH2>
      <LegalP>
        Pertanyaan tentang ketentuan ini:{` `}
        <a href="mailto:madajabbar22@gmail.com" style={{ color: "#b6892f", fontWeight: 600 }}>
          madajabbar22@gmail.com
        </a>
        .
      </LegalP>
    </LegalLayout>
  );
}
