import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanTitle } from "./title.ts";

const base = { type: "partition", gender: "female", billsIncluded: true, occupancy: "single" } as const;

test("raw pasted titles get a clean title", () => {
  assert.equal(cleanTitle({ ...base, title: "Available in al rigga solo 1200 rent" }, "Al Rigga"), "Partition in Al Rigga · ladies · bills incl.");
  assert.equal(cleanTitle({ ...base, title: "🔥 Bed space Karama" }, "Karama"), "Partition in Karama · ladies · bills incl.");
});

test("well-written titles are kept", () => {
  assert.equal(cleanTitle({ ...base, title: "Partition near Mall of the Emirates metro (ladies)" }, "Al Barsha"), "Partition near Mall of the Emirates metro (ladies)");
  assert.equal(cleanTitle({ ...base, title: "Studio in JLT, AED 4,500" }, "JLT"), "Studio in JLT, AED 4,500");
});
