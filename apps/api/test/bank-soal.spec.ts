/**
 * Invarian bank soal yang TERLAYANI battle (shared/questions/, dibaca
 * apps/api/src/battle/questions.data.ts): CPNS drill + Try Out 1 + Try Out 2 + Try Out 4,
 * UTBK drill (280) + Try Out 1 + Try Out 2 + Try Out 3.
 *
 * Di luar cakupan (belum terlayani, jangan dianggap lolos oleh test ini):
 * shared/questions/tryout_03.json dan soal/seed_questions_v1.json — tangga
 * TKP keduanya masih seri per 2026-12-19 (TO3 38/45, seed 10/10) dan perlu
 * irisan rapikan tersendiri sebelum ikut dilayani.
 */
import * as fs from "fs";
import * as path from "path";

interface Opsi { kunci: string; teks: string; skor: number }
interface Soal {
  id: string; subtes: string; topik: string; kesulitan: string; hp: number;
  pertanyaan: string; opsi: Opsi[]; kunci_jawaban: string; pembahasan: string;
}

const Q_DIR = path.join(__dirname, "..", "..", "..", "shared", "questions");
const SETS: Record<string, string> = {
  "cpns/drill": "drill_pool.json",
  "cpns/tryout1": "tryout_01.json",
  "cpns/tryout2": "tryout_02.json",
  "cpns/tryout4": "tryout_04.json",
  "utbk/drill": "utbk_drill_pool.json",
  "utbk/tryout1": "utbk_tryout_01.json",
  "utbk/tryout2": "utbk_tryout_02.json",
  "utbk/tryout3": "utbk_tryout_03.json",
};

const bank: Array<{ set: string; q: Soal }> = [];
for (const [set, file] of Object.entries(SETS)) {
  const data = JSON.parse(fs.readFileSync(path.join(Q_DIR, file), "utf8"));
  expect(Array.isArray(data)).toBe(true);
  for (const q of data as Soal[]) bank.push({ set, q });
}
const cpns = bank.filter((x) => x.set.startsWith("cpns/"));
const label = (x: { set: string; q: Soal }) => `${x.set}:${x.q?.id ?? "(tanpa id)"}`;
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

describe("bank soal terlayani — invarian", () => {
  it("memuat seluruh set terlayani", () => {
    expect(bank.length).toBe(351 + 110 + 110 + 110 + 280 + 155 + 155 + 155);
    expect(cpns.filter((x) => x.q.subtes === "TKP").length).toBe(80 + 45 + 45 + 45);
  });

  it("skema: field wajib, tipe, opsi A-E lengkap, teks tidak kosong", () => {
    const rusak: string[] = [];
    for (const x of bank) {
      const q = x.q;
      const cek = (ok: boolean, pesan: string) => { if (!ok) rusak.push(`${label(x)} ${pesan}`); };
      cek(typeof q.id === "string" && q.id.trim() !== "", "id kosong");
      cek(typeof q.subtes === "string" && q.subtes.trim() !== "", "subtes kosong");
      cek(typeof q.topik === "string" && q.topik.trim() !== "", "topik kosong");
      cek(["mudah", "sedang", "sulit", "sukar"].includes(q.kesulitan), `kesulitan '${q.kesulitan}'`);
      cek(Number.isInteger(q.hp) && q.hp > 0, `hp '${q.hp}'`);
      cek(typeof q.pertanyaan === "string" && q.pertanyaan.trim() !== "", "pertanyaan kosong");
      cek(typeof q.pembahasan === "string" && q.pembahasan.trim() !== "", "pembahasan kosong");
      cek(Array.isArray(q.opsi) && q.opsi.length === 5, "opsi harus 5");
      if (Array.isArray(q.opsi)) {
        cek(q.opsi.map((o) => o.kunci).sort().join("") === "ABCDE", "kunci opsi harus A-E unik");
        for (const o of q.opsi) {
          cek(typeof o.teks === "string" && o.teks.trim() !== "", `teks opsi ${o.kunci} kosong`);
          cek(Number.isInteger(o.skor), `skor opsi ${o.kunci} bukan integer`);
        }
      }
    }
    expect(rusak).toEqual([]);
  });

  it("id unik global lintas set dan track", () => {
    const seen = new Map<string, string>();
    const duplikat: string[] = [];
    for (const x of bank) {
      const prev = seen.get(x.q.id);
      if (prev) duplikat.push(`${x.q.id} di ${prev} dan ${x.set}`);
      seen.set(x.q.id, x.set);
    }
    expect(duplikat).toEqual([]);
  });

  it("nol pertanyaan identik (stem + seluruh teks opsi)", () => {
    // Stem yang sama boleh berulang bila opsinya berbeda (mis. figural/verbal
    // "manakah yang paling berbeda?"); yang dilarang soal utuh yang sama persis.
    const seen = new Map<string, string>();
    const duplikat: string[] = [];
    for (const x of bank) {
      const key = norm(x.q.pertanyaan) + "||" + x.q.opsi.map((o) => norm(o.teks)).sort().join("|");
      const prev = seen.get(key);
      if (prev) duplikat.push(`${label(x)} identik dengan ${prev}`);
      seen.set(key, label(x));
    }
    expect(duplikat).toEqual([]);
  });

  it("kunci_jawaban ada di opsi dan satu-satunya opsi skor 5", () => {
    const rusak: string[] = [];
    for (const x of bank) {
      if (!x.q.opsi.some((o) => o.kunci === x.q.kunci_jawaban)) {
        rusak.push(`${label(x)} kunci '${x.q.kunci_jawaban}' tidak ada di opsi`);
      }
      const lima = x.q.opsi.filter((o) => o.skor === 5).map((o) => o.kunci);
      if (lima.length !== 1 || lima[0] !== x.q.kunci_jawaban) {
        rusak.push(`${label(x)} opsi skor 5 = [${lima}] != kunci '${x.q.kunci_jawaban}'`);
      }
    }
    expect(rusak).toEqual([]);
  });

  it("TKP: tangga skor tepat 1-2-3-4-5 unik tanpa seri", () => {
    const seri = cpns
      .filter((x) => x.q.subtes === "TKP")
      .filter((x) => x.q.opsi.map((o) => o.skor).sort((a, b) => a - b).join(",") !== "1,2,3,4,5")
      .map((x) => `${label(x)} skor [${x.q.opsi.map((o) => o.skor)}]`);
    expect(seri).toEqual([]);
  });

  it("non-TKP: tepat satu skor 5, sisanya 0", () => {
    const rusak = bank
      .filter((x) => x.q.subtes !== "TKP")
      .filter((x) => x.q.opsi.map((o) => o.skor).sort((a, b) => a - b).join(",") !== "0,0,0,0,5")
      .map((x) => `${label(x)} skor [${x.q.opsi.map((o) => o.skor)}]`);
    expect(rusak).toEqual([]);
  });

  it("UTBK drill batch2: 70 soal baru DU-<subtes>31-40, 10 per subtes, hp=10, kunci rata", () => {
    const SUBTES = ["PU", "PPU", "PBM", "PK", "LBI", "LBIng", "PM"];
    const drill = bank.filter((x) => x.set === "utbk/drill").map((x) => x.q);
    expect(drill.length).toBe(280);
    for (const sub of SUBTES) {
      expect(drill.filter((q) => q.subtes === sub).length).toBe(40);
    }
    const batch2 = drill.filter((q) => /^DU-(PU|PPU|PBM|PK|LBI|LBIng|PM)(3[1-9]|40)$/.test(q.id));
    expect(batch2.length).toBe(70);
    for (const sub of SUBTES) {
      const ids = batch2.filter((q) => q.subtes === sub).map((q) => q.id).sort();
      expect(ids).toEqual(
        Array.from({ length: 10 }, (_, i) => "DU-" + sub + (31 + i)),
      );
      // distribusi kunci rata per subtes: 2 per huruf A-E
      for (const huruf of "ABCDE") {
        expect(
          batch2.filter((q) => q.subtes === sub && q.kunci_jawaban === huruf).length,
        ).toBe(2);
      }
    }
    // hp UTBK pola lama: 10 untuk semua kesulitan (drill + TO), bukan pola CPNS.
    const utbk = bank.filter((x) => x.set.startsWith("utbk/"));
    expect(utbk.filter((x) => x.q.hp !== 10).map(label)).toEqual([]);
    // topik batch2 mengikuti taksonomi drill UTBK lama, bukan label baru.
    const topikLama = new Set(
      drill.filter((q) => !batch2.includes(q)).map((q) => q.subtes + "|" + q.topik),
    );
    expect(
      batch2.filter((q) => !topikLama.has(q.subtes + "|" + q.topik)).map((q) => q.id),
    ).toEqual([]);
    // nol stem identik: stem batch2 tidak boleh sama dengan stem mana pun
    // di bank terlayani (lebih ketat dari invarian stem+opsi di atas).
    const stemLain = new Map<string, string>();
    for (const x of bank) {
      if (!batch2.includes(x.q)) stemLain.set(norm(x.q.pertanyaan), label(x));
    }
    const stemBatch2 = new Set<string>();
    const tabrakan: string[] = [];
    for (const q of batch2) {
      const stem = norm(q.pertanyaan);
      if (stemLain.has(stem)) tabrakan.push(q.id + " identik dengan " + stemLain.get(stem));
      if (stemBatch2.has(stem)) tabrakan.push(q.id + " identik antar-batch2");
      stemBatch2.add(stem);
    }
    expect(tabrakan).toEqual([]);
  });

  it("CPNS: hp mengikuti pola mudah=10, sedang=20, sulit=35", () => {
    // Pola ini hanya berlaku CPNS; bank UTBK saat ini hp=10 untuk semua
    // kesulitan (keputusan balance terpisah, bukan dilanggar diam-diam di sini).
    const pola: Record<string, number> = { mudah: 10, sedang: 20, sulit: 35 };
    const rusak = cpns
      .filter((x) => pola[x.q.kesulitan] !== x.q.hp)
      .map((x) => `${label(x)} ${x.q.kesulitan} hp=${x.q.hp}`);
    expect(rusak).toEqual([]);
  });
});
