import { test } from "node:test";
import assert from "node:assert/strict";
import areas from "./data/areas.json" with { type: "json" };
import type { Area } from "./types.ts";
import { parseSearchQuery } from "./query.ts";

const A = areas as Area[];

test("rent query in plain words", () => {
  const q = parseSearchQuery("ladies partition near Burjuman under 1.5k bills included", A);
  assert.equal(q.intent, "rent");
  assert.equal(q.type, "partition");
  assert.equal(q.areaSlug, "burjuman");
  assert.equal(q.maxPrice, 1500);
  assert.equal(q.gender, "female");
  assert.equal(q.billsIncluded, true);
});

test("budget without keyword, area alias", () => {
  const q = parseSearchQuery("bed space karama 700", A);
  assert.equal(q.type, "bed_space");
  assert.equal(q.areaSlug, "al-karama");
  assert.equal(q.maxPrice, 700);
});

test("buy intent with beds and millions", () => {
  const q = parseSearchQuery("buy 1 bedroom off plan in JVC under 900k", A);
  assert.equal(q.intent, "buy");
  assert.equal(q.beds, 1);
  assert.equal(q.maxPrice, 900_000);
});

test("nothing understood", () => {
  assert.equal(parseSearchQuery("hello can you help", A).understood, false);
});
