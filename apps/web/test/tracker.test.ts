import assert from "node:assert";
import {
  TRACKER_MAX,
  addTrackerEntry,
  setTrackerStatus,
  removeTrackerEntry,
  type TrackerEntry,
} from "../lib/tracker";

let seq = 0;
function mk(id: string): TrackerEntry {
  seq++;
  return {
    id,
    status: "Belum dilamar",
    savedAt: String(seq),
    snapshot: {
      jabatan: "JABATAN X",
      instansi: "KLHK",
      unit_penempatan: "UNIT",
      lokasi: "L",
      kuota: 1,
      jenjang: "S-1",
      kualifikasi_raw: "S-1 X",
      sumber_url: "http://sumber",
      group: "Exact",
    },
  };
}

// ke-4 ditolak
const tiga = [mk("a"), mk("b"), mk("c")];
const keempat = addTrackerEntry(tiga, mk("d"));
assert.ok(keempat.error, "simpanan ke-4 harus ditolak");
assert.equal(keempat.entries.length, 3);
assert.equal(TRACKER_MAX, 3);

// di bawah maks diterima
const dua = addTrackerEntry([mk("a")], mk("b"));
assert.ok(!dua.error);
assert.equal(dua.entries.length, 2);

// duplikat ditolak
const dup = addTrackerEntry([mk("a")], mk("a"));
assert.ok(dup.error);
assert.equal(dup.entries.length, 1);

// update status
const up = setTrackerStatus(tiga, "b", "SKD");
assert.equal(up.find((e) => e.id === "b")!.status, "SKD");
assert.equal(up.find((e) => e.id === "a")!.status, "Belum dilamar");

// hapus
const rem = removeTrackerEntry(tiga, "a");
assert.equal(rem.length, 2);
assert.ok(!rem.some((e) => e.id === "a"));

console.log("tracker.test: ALL PASS");
