import assert from "node:assert";
import {
  ambangFor,
  comboMultiplier,
  counterAttackDamage,
  damageToEnemy,
  levelFromXp,
  tkpDamage,
  xpForResult,
} from "../lib/math.ts";

// Kombo
assert.equal(comboMultiplier(1), 1.0);
assert.equal(comboMultiplier(2), 1.1);
assert.equal(comboMultiplier(6), 1.5);
assert.equal(comboMultiplier(10), 1.5); // maks +50%

// Damage TWK/TIU: bobot x kombo
assert.equal(damageToEnemy(20, 1), 20);
assert.equal(damageToEnemy(20, 2), 22);
assert.equal(damageToEnemy(35, 6), 53); // 35*1.5 = 52.5 -> 53
assert.equal(damageToEnemy(10, 3), 12); // 10*1.2

// TKP damage
assert.equal(tkpDamage(5), 20);
assert.equal(tkpDamage(2), 8);
assert.equal(tkpDamage(4), 16);

// Serangan balik
assert.equal(counterAttackDamage(10, "TWK", false, 0), 5);
assert.equal(counterAttackDamage(20, "TIU", false, 0), 10);
assert.equal(counterAttackDamage(35, "TWK", false, 0), 15);
assert.equal(counterAttackDamage(35, "TWK", true, 0), 0); // benar: tak ada balik
// TKP: balik hanya bila skor <= 2
assert.equal(counterAttackDamage(20, "TKP", false, 2), 8);
assert.equal(counterAttackDamage(20, "TKP", false, 3), 0);
assert.equal(counterAttackDamage(20, "TKP", true, 5), 0);

// XP / level
assert.equal(xpForResult(10, false), 100);
assert.equal(xpForResult(30, true), 350);
assert.equal(levelFromXp(0), 1);
assert.equal(levelFromXp(100), 2);
assert.equal(levelFromXp(350), 4);

// Ambang
assert.equal(ambangFor("TWK"), 65);
assert.equal(ambangFor("TIU"), 80);
assert.equal(ambangFor("TKP"), 166);

console.log("math.test: ALL PASS");
