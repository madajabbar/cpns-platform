import assert from "node:assert";
import type { Question, Subtes } from "../lib/types";
import { buildResult, normalizeBattleMode } from "../lib/battle";

function mkQ(id: string, subtes: Subtes, score: number): Question {
  return {
    id,
    subtes,
    topik: "t",
    kesulitan: "Mudah",
    hp: 10,
    pertanyaan: `Q ${id}`,
    opsi: [
      { kunci: "A", teks: "benar" },
      { kunci: "B", teks: "salah" },
    ],
    kunci_jawaban: "A",
    pembahasan: "p",
  };
}

function run(subtes: Subtes, scores: number[]) {
  const questions = scores.map((s, i) => mkQ(`${subtes}-${i}`, subtes, s));
  // skor jawaban dari POST /battle/check (sumber kebenaran server).
  const answered = questions.map((q, i) => ({ q, chosen: "A", correct: true, skor: scores[i] }));
  return buildResult("boss", questions, answered);
}

// TWK: 13 benar x 5 = 65 -> lolos
{
  const r = run("TWK", Array(13).fill(5));
  const s = r.subtes.find((x) => x.subtes === "TWK")!;
  assert.equal(s.benar, 13);
  assert.equal(s.skor, 65);
  assert.equal(s.lolos, true);
}

// TIU: 16 benar x 5 = 80 -> lolos
{
  const r = run("TIU", Array(16).fill(5));
  const s = r.subtes.find((x) => x.subtes === "TIU")!;
  assert.equal(s.benar, 16);
  assert.equal(s.skor, 80);
  assert.equal(s.lolos, true);
}

// TKP: jumlah skor opsi terpilih = 166 -> lolos
{
  const r = run("TKP", [...Array(33).fill(5), 1]);
  const s = r.subtes.find((x) => x.subtes === "TKP")!;
  assert.equal(s.skor, 166);
  assert.equal(s.lolos, true);
}

// D-SIT-2: mode tryout (URL langsung) → harus dikenali sebagai bos try out
// resmi (110 soal + timer), bukan jatuh ke drill / default.
{
  assert.equal(normalizeBattleMode("tryout"), "boss");
  assert.equal(normalizeBattleMode("boss"), "boss");
  assert.equal(normalizeBattleMode("drill"), "drill");
  assert.equal(normalizeBattleMode("remedial"), "remedial");
  assert.equal(normalizeBattleMode(undefined), "drill");
  assert.equal(normalizeBattleMode("sembarang"), "drill");
}

console.log("battle.test: ALL PASS");