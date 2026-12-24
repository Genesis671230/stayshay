import { test } from "node:test";
import assert from "node:assert/strict";
import { acceptsHousehold, bedroomsIn, honestType, whoLabel } from "./household.ts";
import type { Listing } from "./types.ts";

const l = (o: Partial<Listing>) => ({ type: "room", title: "Private room", gender: "any", description: "", ...o }) as Listing;

test("male-only and bed spaces never reach families or couples", () => {
  for (const who of ["family", "couple"] as const) {
    assert.equal(acceptsHousehold(l({ type: "studio", title: "Unfurnished Studio (Male only)", gender: "male", preferredTenant: ["Male"] }), who), false);
    assert.equal(acceptsHousehold(l({ type: "bed_space", preferredTenant: ["Couple", "Family"] }), who), false);
  }
});

test("the title's (… only) beats the tenant list", () => {
  const all = ["Male", "Female", "Couple", "Family"];
  assert.equal(acceptsHousehold(l({ title: "Closed Partition Room (Single only)", preferredTenant: all }), "couple"), false);
  assert.equal(acceptsHousehold(l({ title: "Bedroom (Single or Couple only)", preferredTenant: all }), "family"), false);
  assert.equal(acceptsHousehold(l({ title: "Bedroom (Single or Couple only)", preferredTenant: all }), "couple"), true);
  assert.equal(acceptsHousehold(l({ title: "Studio (Couple or Family only)" }), "family"), true);
  assert.equal(acceptsHousehold(l({ title: "Furnished Bedroom (Female or Couple only)", gender: "female" }), "couple"), true);
});

test("a nationality limit doesn't change the household answer", () => {
  assert.equal(acceptsHousehold(l({ title: "Master Bedroom (Indian only)", preferredTenant: ["Couple", "Family"] }), "family"), true);
});

test("female listings count only when they say couple or family", () => {
  assert.equal(acceptsHousehold(l({ gender: "female", preferredTenant: ["Female"] }), "family"), false);
  assert.equal(acceptsHousehold(l({ gender: "female", preferredTenant: ["Female", "Couple", "Family"] }), "family"), true);
});

test("silence is a no, plain words are a yes", () => {
  assert.equal(acceptsHousehold(l({ title: "Maid Room", preferredTenant: ["Male", "Female"] }), "family"), false);
  assert.equal(acceptsHousehold(l({ description: "Near Clock Tower. Suitable for families" }), "family"), true);
});

test("bedrooms come from the title", () => {
  assert.equal(bedroomsIn({ title: "Furnished 2BHK Apartment" }), 2);
  assert.equal(bedroomsIn({ title: "Furnished 1 BHK with Private Balcony" }), 1);
  assert.equal(bedroomsIn({ title: "Furnished room for 3 in Dubai Marina" }), null);
});

test("a family-friendly ladies listing is never labelled ladies only", () => {
  assert.equal(whoLabel(l({ gender: "female", preferredTenant: ["Female", "Couple", "Family"] })), "Ladies or families");
  assert.equal(whoLabel(l({ gender: "female", preferredTenant: ["Female"] })), "Ladies only");
  assert.equal(whoLabel(l({ gender: "male" })), "Men only");
  assert.equal(whoLabel(l({ preferredTenant: ["Male", "Female"] })), null);
});

test("a bedroom filed as a studio is shown as a room", () => {
  const t = (title: string) => honestType({ type: "studio", title });
  assert.equal(t("Spacious Master Bedroom"), "room");
  assert.equal(t("Furnished Luxury Room"), "room");
  assert.equal(honestType({ type: "studio", title: "Furnished Luxury Room", description: "MASTER ROOM", descriptionLines: ["MASTER ROOM", "STUDIO"] }), "studio");
  assert.equal(t("2BHK with Bed Spaces (Indian Male Only)"), "bed_space");
  assert.equal(t("Furnished Studio with Private Balcony"), "studio");
  assert.equal(t("Furnished 1 BHK with Private Balcony"), "studio");
});
