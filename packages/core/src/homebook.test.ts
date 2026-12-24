import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeAreas } from "./homebook.ts";
import type { Area, Listing } from "./types.ts";

const ajman: Area = { slug: "al-rashidiya-ajman", name: "Al Rashidiya (Ajman)", nameAr: "", emirate: "Ajman", lat: 25.4045, lng: 55.441, nearMetro: null, aliases: ["Al Rashidiya"] };
const file = (city: string) => ({ areas: [{ slug: "al-rashidiya", name: "Al Rashidiya", city }] }) as unknown as Parameters<typeof mergeAreas>[1];

test("an area with the same name in another emirate stays its own area", () => {
  const { areas, remap } = mergeAreas([ajman], file("Dubai"), [{ areaSlug: "al-rashidiya", lat: 25.2213, lng: 55.3865 } as Listing]);
  assert.equal(remap.get("al-rashidiya"), undefined);
  const dubai = areas.find((a) => a.slug === "al-rashidiya");
  assert.equal(dubai?.emirate, "Dubai");
  assert.equal(dubai?.lat, 25.2213);
});

test("the import's wrong city does not split an area whose pins match", () => {
  const { remap } = mergeAreas([ajman], file("Dubai"), [{ areaSlug: "al-rashidiya", lat: 25.405, lng: 55.44 } as Listing]);
  assert.equal(remap.get("al-rashidiya"), "al-rashidiya-ajman");
});
