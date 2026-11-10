import assert from "node:assert";
import { computeAnalytics, recordAnswers, ENOUGH_TOTAL } from "../lib/analytics";
import type { PlayerProgress } from "../lib/progress";
import type { BattleResult, Question } from "../lib/types";

function q(id: string, subtes: string, topik: string): Question {
  return {
    id,
    subtes: subtes as Question["subtes"],
    topik,
    kesulitan: "",
    hp: 10,
    pertanyaan: "",
    opsi: [],
    kunci_jawaban: "",
    pembahasan: "",
  };
}

function mkResult(
  answered: Array<{ id: string; subtes: string; topik: string; correct: boolean }>,
): BattleResult {
  return {
    mode: "drill",
    track: "cpns",
    questions: [],
    answered: answered.map((a) => ({
      q: q(a.id, a.subtes, a.topik),
      chosen: "",
      correct: a.correct,
    })),
    subtes: [],
    totalBenar: 0,
    totalSalah: 0,
    xp: 0,
    bossCleared: false,
  } as BattleResult;
}

const base: PlayerProgress = {
  name: "Pejuang",
  xp: 0,
  streak: 0,
  lastActiveDate: "",
  wrongIds: [],
  lastBoss: null,
};

// 1. belum cukup (<10 soal) → enough false
const empty = computeAnalytics(base);
assert.equal(empty.total, 0);
assert.equal(empty.enough, false);
assert.equal(ENOUGH_TOTAL, 10);

// 2. recordAnswers menambahkan riwayat; id sama menimpa hasil terbaru
const p1 = recordAnswers(base, mkResult([
  { id: "q1", subtes: "TWK", topik: "nasionalisme", correct: false },
  { id: "q1", subtes: "TWK", topik: "nasionalisme", correct: true }, // menimpa
]));
assert.equal(Object.keys(p1.answers ?? {}).length, 1);
assert.equal(p1.answers?.q1.correct, true);

// 3. cukup data → topik terlemah urut akurasi naik, minimal 2 percobaan
const p2 = recordAnswers(p1, mkResult([
  { id: "q2", subtes: "TWK", topik: "nasionalisme", correct: false },
  { id: "q3", subtes: "TWK", topik: "nasionalisme", correct: false },
  { id: "q4", subtes: "TWK", topik: "nasionalisme", correct: false },
  { id: "q5", subtes: "TWK", topik: "nasionalisme", correct: false },
  { id: "q6", subtes: "TWK", topik: "nasionalisme", correct: false },
  { id: "q7", subtes: "TWK", topik: "nasionalisme", correct: true },
  { id: "q8", subtes: "TWK", topik: "nasionalisme", correct: true },
  { id: "q9", subtes: "TKP", topik: "integritas", correct: false },
  { id: "q10", subtes: "TKP", topik: "integritas", correct: false },
  { id: "q11", subtes: "TKP", topik: "integritas", correct: false },
  { id: "q12", subtes: "TKP", topik: "integritas", correct: false },
  { id: "q13", subtes: "TIU", topik: "verbal-analogi", correct: false }, // 1× → terfilter
]));

const a = computeAnalytics(p2);
assert.equal(a.total, 13);
assert.equal(a.enough, true);
assert.equal(a.perSubtes.length, 3);

// akurasi per subtes
const twk = a.perSubtes.find((s) => s.subtes === "TWK")!;
assert.equal(twk.benar, 3);
assert.equal(twk.salah, 5);

// 2 topik dengan >=2 percobaan; verbal-analogi (1×) tidak masuk
assert.equal(a.weakest.length, 2);
assert.equal(a.weakest[0].nama, "Integritas"); // 0% → paling lemah
assert.equal(a.weakest[0].floorKey, "integritas");
assert.equal(a.weakest[1].nama, "Nasionalisme"); // 25%
assert.equal(a.weakest[1].floorKey, "nasionalisme");
assert.equal(a.weakest[1].subtes, "TWK");

console.log("analytics.test: ALL PASS");
