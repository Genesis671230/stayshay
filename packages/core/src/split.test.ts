import { test } from "node:test";
import assert from "node:assert/strict";
import { splitRent } from "./split.ts";

test("fair split adds up and charges more for the master", () => {
  const r = splitRent({ rentAed: 9000, billsAed: 900, rooms: [{ name: "Master", sqft: 200, people: 1, privateBath: true }, { name: "Room 2", sqft: 140, people: 1 }, { name: "Room 3", sqft: 120, people: 2 }] });
  assert.equal(r.check, 9000);
  assert.ok(r.rows[0].roomRentAed > r.rows[1].roomRentAed);
  assert.equal(r.rows[2].billsPerPersonAed, 225);
});

test("equal split per person", () => {
  const r = splitRent({ rentAed: 6000, rooms: [{ name: "A", people: 1 }, { name: "B", people: 2 }], method: "equal" });
  assert.deepEqual(r.rows.map((x) => x.perPersonAed), [2000, 2000]);
});
