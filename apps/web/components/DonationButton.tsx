"use client";

import { donationUrl } from "../lib/donasi";

/** Ajakan donasi sukarela di footer landing. Journey of Vidya gratis semua;
 * tombol hanya tampil bila NEXT_PUBLIC_DONATION_URL terpasang di environment. */
export default function DonationButton() {
  const url = donationUrl({ NEXT_PUBLIC_DONATION_URL: process.env.NEXT_PUBLIC_DONATION_URL });
  if (!url) return null;
  return (
    <p className="land-donasi">
      Journey of Vidya gratis untuk semua. Kalau terbantu dan mau ikut menutup biaya server,
      donasi sukarela bisa lewat{" "}
      <a href={url} target="_blank" rel="noopener noreferrer">tautan donasi ini</a>.
      Tanpa donasi pun semua fitur tetap terbuka.
    </p>
  );
}
