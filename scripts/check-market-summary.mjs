#!/usr/bin/env node
// Rules the public price medians depend on. Free: made-up rows, no paid calls.
import assert from "node:assert/strict";
import { beds, summarise, yearly } from "./market-summary.mjs";

const area = { lat: 25.06, lng: 55.21 };
const row = (id, priceAmount, x = {}) => ({ id, rowType: "listing", currency: "AED", pricePeriod: "yearly", numBedrooms: "1", priceAmount, geo: { lat: 25.061, lng: 55.211 }, ...x });
const five = [60, 70, 80, 90, 100].map((p, i) => row(i, p * 1000));
const rent = (rows) => summarise(area, [{ source: "bayut", purpose: "rent", rows }]);

assert.deepEqual(rent(five).rent, { 1: { n: 5, median: 80000, low: 70000, high: 90000 } });
assert.deepEqual(rent(five.slice(0, 4)).rent, {}, "too few adverts show nothing");
assert.equal(rent([...five, row(9, 500000, { geo: { lat: 25.2, lng: 55.4 } })]).dropped, 1, "another area is left out");
assert.equal(rent([...five, row(9, 3000, { pricePeriod: "weekly" })]).rent[1].n, 5, "weekly prices are left out");
assert.equal(yearly(row(1, 5000, { pricePeriod: "monthly" })), 60000);
assert.equal(yearly(row(1, 5000, { pricePeriod: null })), null);
assert.deepEqual(["studio", 0, "2", "7", null].map((v) => beds({ numBedrooms: v })), [0, 0, 2, null, null]);
const both = five.map((r) => ({ ...r, size: 700 + r.id }));
assert.equal(summarise(area, [{ source: "bayut", purpose: "rent", rows: both }, { source: "propertyfinder", purpose: "rent", rows: both }]).rent[1].n, 5, "one flat on both sites counts once");
assert.ok(!JSON.stringify(rent([...five, row(9, 90000, { phones: [{ value: "0501234567" }], person: { name: "Agent" } })])).includes("Agent"));
console.log("market summary: ok");
