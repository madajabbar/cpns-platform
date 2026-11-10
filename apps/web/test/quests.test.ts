// Misi harian — progres & bonus XP + reset per tanggal.
import assert from "node:assert";
import { questsForDate, currentQuests, applyBattleToQuests, QUEST_XP_BONUS, type QuestState, type QuestKind } from "../lib/quests";
import type { BattleResult } from "../lib/types";

function r(over: Partial<BattleResult> = {}): BattleResult {
  return {
    mode: "drill",
    subtes: "TWK",
    questions: [],
    answered: [],
    totalBenar: 0,
    xp: 0,
    ...over,
  } as BattleResult;
}

function state(kinds: QuestKind[]): QuestState {
  return {
    date: "2026-01-01",
    missions: kinds.map((kind) => ({ kind, label: kind, target: 1, progress: 0, done: false })),
  };
}

// reset per tanggal: 3 misi berputar deterministik
{
  const a = questsForDate("2026-01-01");
  const b = questsForDate("2026-01-02");
  assert.equal(a.missions.length, 3);
  assert.notDeepEqual(a.missions.map((m) => m.kind), b.missions.map((m) => m.kind));
}

// currentQuests regenerasi bila tanggal berbeda dari hari ini
{
  const s = questsForDate("2026-01-01");
  const cur = currentQuests(s);
  assert.equal(cur.missions.length, 3);
  assert.equal(cur.date, new Date().toISOString().slice(0, 10));
}

// drill tuntas → 1 misi rampung + bonus XP
{
  const s = state(["battle_drill"]);
  const { quests, bonusXp } = applyBattleToQuests(s, r({ mode: "drill" }));
  assert.equal(quests.missions[0].progress, 1);
  assert.equal(quests.missions[0].done, true);
  assert.equal(bonusXp, QUEST_XP_BONUS);
}

// bukan drill → tidak menambah misi drill; boss_attempt naik
{
  const s = state(["battle_drill", "boss_attempt"]);
  const { quests, bonusXp } = applyBattleToQuests(s, r({ mode: "boss" }));
  assert.equal(quests.missions[0].progress, 0);
  assert.equal(quests.missions[1].progress, 1);
  assert.equal(bonusXp, QUEST_XP_BONUS);
}

// bonus hanya sekali per misi (sudah tuntas tidak ditambah lagi)
{
  let s = state(["battle_drill"]);
  const { quests: s1, bonusXp: b1 } = applyBattleToQuests(s, r({ mode: "drill" }));
  s = s1;
  assert.equal(b1, QUEST_XP_BONUS);
  const { quests: s2, bonusXp: b2 } = applyBattleToQuests(s, r({ mode: "drill" }));
  assert.equal(s2.missions[0].done, true);
  assert.equal(b2, 0);
}

console.log("quests.test: ALL PASS");
