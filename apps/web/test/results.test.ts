import assert from "node:assert";
import { isVictory, didLevelUp } from "../lib/results";

// isVictory
assert.equal(isVictory({ mode: "drill", bossCleared: false }), true);
assert.equal(isVictory({ mode: "remedial", bossCleared: false }), true);
assert.equal(isVictory({ mode: "boss", bossCleared: true }), true);
assert.equal(isVictory({ mode: "boss", bossCleared: false }), false);

// didLevelUp (level = floor(xp/100)+1)
assert.equal(didLevelUp(0, 50), false); // 0 -> 50, level 1
assert.equal(didLevelUp(90, 30), true); // 90 -> 120, level 1 -> 2
assert.equal(didLevelUp(200, 99), false); // 200 -> 299, level 3 tetap
assert.equal(didLevelUp(200, 100), true); // 200 -> 300, level 3 -> 4

console.log("results.test: ALL PASS");
