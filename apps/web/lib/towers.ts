// Struktur lantai menara — taksonomi materi SKD per subtes.
// Sumber struktur: docs/10_RISET_PEMBANGUNAN_DAN_TAKSONOMI.md (Bagian A.2–A.4).
// Konstanta data — mudah diperluas di Fase Konten (tambah entri floor).
import type { Question, Subtes } from "./types";
import { allQuestions, shuffle } from "./questions";

export interface Floor {
  key: string; // id topik kanonik (dipakai di URL & filter)
  nama: string; // nama lantai = subopik
  musuh: string; // nama musuh JRPG lantai ini
  menara: string; // nama menara induk
  deskripsi: string;
  exact: string[]; // nilai topik ternormalisasi yang memenuhi lantai ini
}

export interface Tower {
  subtes: Subtes;
  nama: string; // nama menara
  tagline: string;
  floors: Floor[];
}

/** Normalisasi label topik: huruf kecil, hanya alfanumerik. */
export function normalizeTag(s: string): string {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export const TOWERS: Tower[] = [
  {
    subtes: "TWK",
    nama: "Menara Cinta Tanah Air",
    tagline: "Wawasan kebangsaan",
    floors: [
      {
        key: "nasionalisme",
        nama: "Nasionalisme",
        musuh: "Prajurit Apatis",
        menara: "Menara Cinta Tanah Air",
        deskripsi: "Identitas nasional, sejarah perjuangan, wawasan nusantara.",
        exact: ["nasionalisme"],
      },
      {
        key: "integritas",
        nama: "Integritas",
        musuh: "Golem Plagiat",
        menara: "Menara Keteguhan Hati",
        deskripsi: "Komitmen, ketulusan, anti-korupsi, konsistensi ucap-tindak.",
        exact: ["integritas"],
      },
      {
        key: "bela-negara",
        nama: "Bela Negara",
        musuh: "Serdadu Ragu",
        menara: "Menara Benteng Pertahanan",
        deskripsi: "Lima nilai dasar bela negara, ancaman militer & non-militer.",
        exact: ["belanegara"],
      },
      {
        key: "pilar-negara",
        nama: "Pilar Negara",
        musuh: "Gargoyle Disintegrasi",
        menara: "Menara Empat Pilar",
        deskripsi: "Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika.",
        exact: ["pilarnegara"],
      },
      {
        key: "bahasa-negara",
        nama: "Bahasa Negara",
        musuh: "Imp Parafrase",
        menara: "Menara Bahasa Persatuan",
        deskripsi: "Bahasa persatuan, kata baku, kalimat efektif.",
        exact: ["bahasanegara"],
      },
    ],
  },
  {
    subtes: "TIU",
    nama: "Menara Aritmetika & Penalaran",
    tagline: "Intelegensia umum",
    floors: [
      {
        key: "verbal-analogi",
        nama: "Analogi Verbal",
        musuh: "Bajak Laut Metafora",
        menara: "Menara Perumpamaan",
        deskripsi: "Melihat kesamaan hubungan antar dua konsep/kata.",
        exact: ["verbalanalogi"],
      },
      {
        key: "verbal-silogisme",
        nama: "Silogisme",
        musuh: "Naga Premis Palsu",
        menara: "Menara Logika Deduktif",
        deskripsi: "Penarikan kesimpulan dari premis logis.",
        exact: ["verbalsilogisme"],
      },
      {
        key: "verbal-analitis",
        nama: "Analitis",
        musuh: "Raksasa Kesimpulan",
        menara: "Menara Penalaran Kasus",
        deskripsi: "Analisis struktur informasi untuk menarik kesimpulan.",
        exact: ["verbalanalitis"],
      },
      {
        key: "numerik-berhitung",
        nama: "Berhitung",
        musuh: "Djinn Operasi",
        menara: "Menara Aritmetika",
        deskripsi: "Operasi aritmetika dasar, pecahan, persen.",
        exact: ["numerikberhitung"],
      },
      {
        key: "numerik-deret",
        nama: "Deret Angka",
        musuh: "Kobold Deret",
        menara: "Menara Pola Bilangan",
        deskripsi: "Melanjutkan / menemukan pola barisan bilangan.",
        exact: ["numerikderet", "numerikderetangka"],
      },
      {
        key: "numerik-perbandingan",
        nama: "Perbandingan Kuantitatif",
        musuh: "Specter Perbandingan",
        menara: "Menara Timbangan Kuantitatif",
        deskripsi: "Membandingkan dua besaran.",
        exact: ["numerikperbandingan", "numerikperbandingankuantitatif"],
      },
      {
        key: "numerik-soal-cerita",
        nama: "Soal Cerita Numerik",
        musuh: "Troll Cerita",
        menara: "Menara Kisah Numerik",
        deskripsi: "Penerapan konsep matematika pada masalah kontekstual.",
        exact: ["numeriksoalcerita"],
      },
      {
        key: "figural-analogi-gambar",
        nama: "Analogi Gambar",
        musuh: "Mimik Figural",
        menara: "Menara Pantulan Gambar",
        deskripsi: "Hubungan/pola pada dua set gambar.",
        exact: ["figuralanalogigambar"],
      },
      {
        key: "figural-ketidaksamaan",
        nama: "Ketidaksamaan Figural",
        musuh: "Doppelgänger Beda",
        menara: "Menara Pencari Anomali",
        deskripsi: "Menemukan gambar yang berbeda/ganjil.",
        exact: ["figuralketidaksamaan"],
      },
      {
        key: "figural-serial",
        nama: "Serial Figural",
        musuh: "Gelatik Pola",
        menara: "Menara Deret Visual",
        deskripsi: "Melanjutkan deret/urutan gambar.",
        exact: ["figuralserial"],
      },
    ],
  },
  {
    subtes: "TKP",
    nama: "Menara Watak Abdi",
    tagline: "Karakteristik pribadi",
    floors: [
      {
        key: "pelayanan-publik",
        nama: "Pelayanan Publik",
        musuh: "Birokrat Dingin",
        menara: "Menara Abdi Masyarakat",
        deskripsi: "Orientasi pelayanan, empati, kepuasan masyarakat.",
        exact: ["pelayananpublik"],
      },
      {
        key: "jejaring-kerja",
        nama: "Jejaring Kerja",
        musuh: "Isolator",
        menara: "Menara Kolaborasi",
        deskripsi: "Kerja sama, kolaborasi lintas unit, peran tim.",
        exact: ["jejaringkerja"],
      },
      {
        key: "sosial-budaya",
        nama: "Sosial Budaya",
        musuh: "Diskriminator",
        menara: "Menara Keberagaman",
        deskripsi: "Menghargai keberagaman, adaptasi budaya, gotong royong.",
        exact: ["sosialbudaya"],
      },
      {
        key: "tik",
        nama: "Teknologi Informasi",
        musuh: "Buta Teknologi",
        menara: "Menara Digital",
        deskripsi: "Pemanfaatan TIK, literasi digital, keamanan informasi.",
        exact: ["tik", "teknologiinformasidankomunikasi"],
      },
      {
        key: "profesionalisme",
        nama: "Profesionalisme",
        musuh: "Gerombolan Malas",
        menara: "Menara Integritas Profesi",
        deskripsi: "Komitmen mutu, tanggung jawab, inisiatif, pengembangan diri.",
        exact: ["profesionalisme"],
      },
      {
        key: "anti-radikalisme",
        nama: "Anti-Radikalisme",
        musuh: "Sarang Intoleransi",
        menara: "Menara Moderasi",
        deskripsi: "Toleransi, moderasi, menolak paham radikal.",
        exact: ["antiradikalisme"],
      },
    ],
  },
];

export function findFloor(key?: string): (Floor & { subtes: Subtes }) | undefined {
  if (!key) return undefined;
  for (const tw of TOWERS) {
    const f = tw.floors.find((x) => x.key === key);
    if (f) return { ...f, subtes: tw.subtes };
  }
  return undefined;
}

export function floorMatches(f: Floor, q: Question): boolean {
  const t = normalizeTag(q.topik || "");
  return f.exact.some((k) => t === k);
}

export function floorCount(f: Floor): number {
  return allQuestions().filter((q) => floorMatches(f, q)).length;
}

export function floorAvailable(f: Floor): boolean {
  return floorCount(f) > 0;
}

/** Soal terfokus lantai: filter pool by topik; jujur kosong bila belum ada tag. */
export function floorQuestions(f: Floor, n = 10): Question[] {
  return shuffle(allQuestions().filter((q) => floorMatches(f, q))).slice(0, n);
}
