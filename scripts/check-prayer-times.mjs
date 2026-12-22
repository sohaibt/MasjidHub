// Self-check for the pure prayer-time helpers. Run with `npm test`.
// Node strips the TypeScript types on import, so no test runner is needed.
import assert from "node:assert/strict";
import {
  findPendingIqamah,
  resolveIqamah,
} from "../src/lib/prayer-times.ts";

const entries = [
  { key: "Fajr", time: "05:44" },
  { key: "Sunrise", time: "07:04" },
  { key: "Dhuhr", time: "11:49" },
  { key: "Isha", time: "23:55" },
];
const at = (h, m, s = 0) => h * 3600 + m * 60 + s;
const withIqamah = (raw) => (key, adhan) => resolveIqamah(raw[key], adhan);
const offsets = withIqamah({ Fajr: "+20", Dhuhr: "+15", Isha: "+15" });

// Inside Fajr's window.
assert.deepEqual(findPendingIqamah(entries, offsets, at(5, 50)), {
  key: "Fajr",
  iqamah: "06:04",
  secondsUntil: 840,
});
// Starts exactly at the adhan, ends exactly at the iqamah.
assert.equal(findPendingIqamah(entries, offsets, at(5, 44))?.secondsUntil, 1200);
assert.equal(findPendingIqamah(entries, offsets, at(6, 4)), null);
assert.equal(findPendingIqamah(entries, offsets, at(5, 43, 59)), null);

// Isha iqamah crossing midnight, before and after 00:00.
assert.deepEqual(findPendingIqamah(entries, offsets, at(23, 58)), {
  key: "Isha",
  iqamah: "00:10",
  secondsUntil: 720,
});
assert.equal(findPendingIqamah(entries, offsets, at(0, 5))?.key, "Isha");
assert.equal(findPendingIqamah(entries, offsets, at(0, 5))?.secondsUntil, 300);
assert.equal(findPendingIqamah(entries, offsets, at(0, 11)), null);

// Sunrise is never a prayer, even if someone sets an iqamah for it.
assert.equal(
  findPendingIqamah(entries, withIqamah({ Sunrise: "+5" }), at(7, 6)),
  null
);
// A fixed iqamah typed before its adhan is ignored, not read as tomorrow.
assert.equal(
  findPendingIqamah(entries, withIqamah({ Dhuhr: "11:00" }), at(11, 50)),
  null
);
// A fixed iqamah after its adhan works like an offset.
assert.equal(
  findPendingIqamah(entries, withIqamah({ Dhuhr: "1:15 PM" }), at(12, 0))
    ?.secondsUntil,
  at(13, 15) - at(12, 0)
);
// No iqamah configured: nothing pending.
assert.equal(findPendingIqamah(entries, withIqamah({}), at(5, 50)), null);

// Direct parsing checks for offsets and clock times.
assert.equal(resolveIqamah("+20", "05:44"), "06:04");
assert.equal(resolveIqamah("+15 min", "11:49"), "12:04");
assert.equal(resolveIqamah("1:15 PM", "11:49"), "13:15");
assert.equal(resolveIqamah("13:15", "11:49"), "13:15");
assert.equal(resolveIqamah("6:15pm", "18:00"), "18:15");
assert.equal(resolveIqamah("", "05:44"), null);
assert.equal(resolveIqamah("not-a-time", "05:44"), null);

console.log("all prayer-time checks passed");
