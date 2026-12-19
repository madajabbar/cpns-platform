/**
 * Invarian bank Try Out CPNS #4 (shared/questions/tryout_04.json, batch 2b):
 * 110 soal original kisi-kisi KepmenPANRB 321/2024 — TWK 30 / TIU 35 / TKP 45.
 *
 * File terpisah dari bank-soal.spec.ts (PR66, belum merge saat file ini
 * dibuat) agar tidak konflik; setelah PR66 merge, TO4 dapat dimasukkan ke
 * daftar set terlayani di sana. Try Out #3 sengaja TIDAK terlayani
 * (tangga skor TKP-nya masih seri), jadi bos terdaftar berikutnya adalah #4.
 */
import * as fs from "fs";
import * as path from "path";
import { allQuestions, bossQuestions } from "../src/battle/questions.data";

interface Opsi { kunci: string; teks: string; skor: number }
interface Soal {
  id: string; subtes: string; topik: string; kesulitan: string; hp: number;
  pertanyaan: string; opsi: Opsi[]; kunci_jawaban: string; pembahasan: string;
}

const Q_DIR = path.join(__dirname, "..", "..", "..", "shared", "questions");
const baca = (file: string): Soal[] =>
  JSON.parse(fs.readFileSync(path.join(Q_DIR, file), "utf8")) as Soal[];

const to4 = baca("tryout_04.json");
const bankLama: Array<{ file: string; q: Soal }> = [];
for (const file of fs.readdirSync(Q_DIR).filter((f) => f.endsWith(".json") && f !== "tryout_04.json")) {
  for (const q of baca(file)) bankLama.push({ file, q });
}
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const hitung = <T,>(xs: T[], f: (x: T) => string) => {
  const m: Record<string, number> = {};
  for (const x of xs) m[f(x)] = (m[f(x)] ?? 0) + 1;
  return m;
};

describe("bank Try Out #4 CPNS — invarian", () => {
  it("110 soal: TWK 30 / TIU 35 / TKP 45, urut subtes resmi", () => {
    expect(to4.length).toBe(110);
    expect(hitung(to4, (q) => q.subtes)).toEqual({ TWK: 30, TIU: 35, TKP: 45 });
    expect(to4.map((q) => q.subtes)).toEqual([
      ...Array(30).fill("TWK"), ...Array(35).fill("TIU"), ...Array(45).fill("TKP"),
    ]);
    expect(to4.every((q) => /^TO4-(TWK|TIU|TKP)\d{2}$/.test(q.id))).toBe(true);
  });

  it("topik seimbang mengikuti kisi-kisi per subtes", () => {
    const topik = (sub: string) => hitung(to4.filter((q) => q.subtes === sub), (q) => q.topik);
    expect(topik("TWK")).toEqual({
      nasionalisme: 6, integritas: 6, "bela negara": 6, "pilar negara": 8, "bahasa negara": 4,
    });
    expect(topik("TIU")).toEqual({
      "verbal - analogi": 4, "verbal - silogisme": 3, "verbal - analitis": 3,
      "numerik - berhitung": 4, "numerik - deret angka": 4,
      "numerik - perbandingan kuantitatif": 3, "numerik - soal cerita": 3,
      "figural - analogi gambar": 4, "figural - ketidaksamaan": 4, "figural - serial": 3,
    });
    expect(topik("TKP")).toEqual({
      "pelayanan publik": 8, "jejaring kerja": 8, "sosial budaya": 8,
      "teknologi informasi dan komunikasi": 7, profesionalisme: 7, "anti-radikalisme": 7,
    });
  });

  it("kesulitan dan hp mengikuti pola mudah=10, sedang=20, sulit=35", () => {
    const sulit = (sub: string) => hitung(to4.filter((q) => q.subtes === sub), (q) => q.kesulitan);
    expect(sulit("TWK")).toEqual({ mudah: 9, sedang: 15, sulit: 6 });
    expect(sulit("TIU")).toEqual({ mudah: 11, sedang: 17, sulit: 7 });
    expect(sulit("TKP")).toEqual({ mudah: 15, sedang: 20, sulit: 10 });
    const pola: Record<string, number> = { mudah: 10, sedang: 20, sulit: 35 };
    expect(to4.filter((q) => pola[q.kesulitan] !== q.hp).map((q) => q.id)).toEqual([]);
  });

  it("skema: opsi A-E urut, teks unik dan tidak kosong, pembahasan lengkap", () => {
    const rusak: string[] = [];
    for (const q of to4) {
      if (q.opsi.map((o) => o.kunci).join("") !== "ABCDE") rusak.push(`${q.id} urutan opsi`);
      if (new Set(q.opsi.map((o) => norm(o.teks))).size !== 5) rusak.push(`${q.id} teks opsi duplikat`);
      if (q.opsi.some((o) => !o.teks.trim() || !Number.isInteger(o.skor))) rusak.push(`${q.id} opsi rusak`);
      if (!q.pertanyaan.trim() || q.pembahasan.trim().length < 40) rusak.push(`${q.id} stem/pembahasan`);
    }
    expect(rusak).toEqual([]);
  });

  it("skor: non-TKP tepat satu 5 sisanya 0; TKP tangga 1-2-3-4-5 unik", () => {
    const rusak = to4.filter((q) => {
      const skor = q.opsi.map((o) => o.skor).sort((a, b) => a - b).join(",");
      return skor !== (q.subtes === "TKP" ? "1,2,3,4,5" : "0,0,0,0,5");
    }).map((q) => q.id);
    expect(rusak).toEqual([]);
    const kunciSalah = to4.filter(
      (q) => q.opsi.filter((o) => o.skor === 5).map((o) => o.kunci).join("") !== q.kunci_jawaban,
    ).map((q) => q.id);
    expect(kunciSalah).toEqual([]);
  });

  it("distribusi kunci seimbang persis: 22 per huruf (6/7/9 per subtes)", () => {
    expect(hitung(to4, (q) => q.kunci_jawaban)).toEqual({ A: 22, B: 22, C: 22, D: 22, E: 22 });
    for (const [sub, perHuruf] of [["TWK", 6], ["TIU", 7], ["TKP", 9]] as const) {
      const dist = hitung(to4.filter((q) => q.subtes === sub), (q) => q.kunci_jawaban);
      expect(Object.values(dist)).toEqual(Array(5).fill(perHuruf));
    }
  });

  it("id unik global dan nol pertanyaan identik dengan bank lama / antar soal baru", () => {
    const idLama = new Set(bankLama.map((x) => x.q.id));
    expect(to4.filter((q) => idLama.has(q.id)).map((q) => q.id)).toEqual([]);
    expect(new Set(to4.map((q) => q.id)).size).toBe(110);
    const stemLama = new Set(bankLama.map((x) => norm(x.q.pertanyaan)));
    expect(to4.filter((q) => stemLama.has(norm(q.pertanyaan))).map((q) => q.id)).toEqual([]);
    expect(new Set(to4.map((q) => norm(q.pertanyaan))).size).toBe(110);
  });

  it("kunci soal hitungan TIU sesuai hitung ulang", () => {
    const teksKunci = (id: string) => {
      const q = to4.find((x) => x.id === id)!;
      return q.opsi.find((o) => o.kunci === q.kunci_jawaban)!.teks;
    };
    // Dihitung ulang independen di soal/batch2b/cek_to4.py.
    expect(teksKunci("TO4-TIU11")).toBe("48");        // 15% x 320
    expect(teksKunci("TO4-TIU12")).toBe("3/4");       // 5/6 - 1/3 + 1/4
    expect(teksKunci("TO4-TIU13")).toBe("18");        // √169 + 2^5 - 3^3
    expect(teksKunci("TO4-TIU14")).toBe("38");        // (7/8-3/4)x64 + 15% x 200
    expect(teksKunci("TO4-TIU15")).toBe("23");        // deret +4
    expect(teksKunci("TO4-TIU16")).toBe("42");        // selisih +12
    expect(teksKunci("TO4-TIU17")).toBe("1");         // dibagi 3
    expect(teksKunci("TO4-TIU18")).toBe("159");       // x2+1
    expect(teksKunci("TO4-TIU19")).toBe("P < Q");     // 0,60 < 0,65
    expect(teksKunci("TO4-TIU20")).toBe("x < y");     // 7 < 8
    expect(teksKunci("TO4-TIU21")).toBe("P > Q");     // 81 > 80
    expect(teksKunci("TO4-TIU22")).toBe("150 km");    // 60 x 2,5
    expect(teksKunci("TO4-TIU23")).toBe("4 hari");    // kerja bersama
    expect(teksKunci("TO4-TIU24")).toBe("Rp360.000"); // diskon bertingkat
  });

  it("terdaftar sebagai bos CPNS #4; #3 tetap tidak terlayani", () => {
    const bos4 = bossQuestions("cpns", 4);
    expect(bos4.length).toBe(110);
    expect(bos4.every((q) => q.id.startsWith("TO4-"))).toBe(true);
    expect(hitung(bos4, (q) => q.subtes)).toEqual({ TWK: 30, TIU: 35, TKP: 45 });
    // TO3 belum layak layani: tryout=3 jatuh ke #1, tidak pernah menyajikan TO3.
    const bos3 = bossQuestions("cpns", 3);
    expect(bos3.some((q) => q.id.startsWith("TO3-"))).toBe(false);
    expect(allQuestions("cpns").some((q) => q.id.startsWith("TO3-"))).toBe(false);
    expect(allQuestions("cpns").filter((q) => q.id.startsWith("TO4-")).length).toBe(110);
    // UTBK tidak punya #4: jatuh ke #1 utbk.
    expect(bossQuestions("utbk", 4).every((q) => !q.id.startsWith("TO4-"))).toBe(true);
  });
});
