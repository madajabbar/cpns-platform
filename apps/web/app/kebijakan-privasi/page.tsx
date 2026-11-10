import type { Metadata } from "next";
import LegalLayout, { LegalH2, LegalP, LegalUl, LegalLi } from "@/components/LegalLayout";
import { PRODUCT_NAME } from "@/lib/brand";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: `Kebijakan privasi ${PRODUCT_NAME}: data yang dikumpulkan, cookie & localStorage, pembayaran via Duitku, iklan, dan hak pengguna.`,
  alternates: { canonical: `${SITE_URL}/kebijakan-privasi` },
};

export default function KebijakanPrivasiPage() {
  return (
    <LegalLayout title="Kebijakan Privasi" updated="10 November 2026">
      <LegalP>
        Kebijakan ini menjelaskan bagaimana <strong>{PRODUCT_NAME}</strong> mengumpulkan,
        menggunakan, dan menyimpan data kamu. Kami berusaha mengumpulkan sesedikit mungkin
        dan hanya yang diperlukan agar layanan berfungsi.
      </LegalP>

      <LegalH2>Data yang Kami Kumpulkan</LegalH2>
      <LegalUl>
        <LegalLi>
          <strong>Email dan nama tampil</strong> — saat kamu membuat akun, untuk identifikasi
          dan mengirim komunikasi terkait akun bila perlu.
        </LegalLi>
        <LegalLi>
          <strong>Progres belajar dan tracker</strong> — jawaban latihan, skor, streak, dan
          formasi yang kamu simpan di tracker disimpan di server agar dapat dilanjutkan lintas
          perangkat saat login.
        </LegalLi>
        <LegalLi>
          <strong>Data papan peringkat</strong> — nama tampil dan skor kamu dapat tampil di
          papan peringkat. Kamu dapat memilih untuk tidak ikut serta (opt-out).
        </LegalLi>
      </LegalUl>

      <LegalH2>Cookie dan localStorage</LegalH2>
      <LegalP>Kami menggunakan cookie dan localStorage browser untuk:</LegalP>
      <LegalUl>
        <LegalLi><strong>Sesi login</strong> — agar kamu tetap masuk saat berpindah halaman.</LegalLi>
        <LegalLi><strong>Preferensi suara</strong> — pengaturan audio yang kamu pilih.</LegalLi>
        <LegalLi><strong>Progres tamu</strong> — progres latihan tanpa akun disimpan di perangkatmu, bukan di server.</LegalLi>
      </LegalUl>

      <LegalH2>Pembayaran</LegalH2>
      <LegalP>
        Pembayaran untuk Premium diproses oleh <strong>Duitku</strong> sebagai penyedia
        pembayaran pihak ketiga. Kami tidak menyimpan atau mengakses data kartu pembayaranmu.
      </LegalP>

      <LegalH2>Iklan</LegalH2>
      <LegalP>
        Bila iklan diaktifkan, penyedia iklan (misalnya Google) dapat menggunakan cookie iklan
        untuk menampilkan iklan yang relevan. Pengguna Premium bebas iklan.
      </LegalP>

      <LegalH2>Hak Pengguna</LegalH2>
      <LegalP>
        Kamu dapat meminta penghapusan akun dan seluruh data terkait kapan saja. Kirim
        permintaan ke email kontak di bawah; kami proses dalam waktu wajar.
      </LegalP>

      <LegalH2>Kontak</LegalH2>
      <LegalP>
        Pertanyaan kebijakan privasi atau permintaan penghapusan data:{` `}
        <a href="mailto:madajabbar22@gmail.com" style={{ color: "#b6892f", fontWeight: 600 }}>
          madajabbar22@gmail.com
        </a>
        .
      </LegalP>
    </LegalLayout>
  );
}
