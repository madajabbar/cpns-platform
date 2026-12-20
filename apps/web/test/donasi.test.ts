import assert from "node:assert";
import { donationUrl } from "../lib/donasi";

assert.equal(donationUrl({}), null, "tanpa env: tombol sembunyi");
assert.equal(donationUrl({ NEXT_PUBLIC_DONATION_URL: "" }), null, "env kosong: sembunyi");
assert.equal(donationUrl({ NEXT_PUBLIC_DONATION_URL: "bukan-url" }), null, "url rusak: sembunyi");
assert.equal(donationUrl({ NEXT_PUBLIC_DONATION_URL: "http://contoh.id/donasi" }), null, "http: sembunyi");
assert.equal(
  donationUrl({ NEXT_PUBLIC_DONATION_URL: "https://contoh.id/donasi" }),
  "https://contoh.id/donasi",
  "https valid: tampil",
);
console.log("donasi.test.ts OK");
