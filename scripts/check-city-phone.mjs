// The city switch and the phone field: the two rules every page and form depends on.
import assert from "node:assert/strict";
import { cityText } from "../apps/web/lib/city-data.ts";
import { COUNTRIES, cleanNational, countryOf } from "../apps/web/lib/countries.ts";

const city = [
  ["Massage at home in Dubai: Swedish", "", "Massage at home in the UAE: Swedish"],
  ["Massage at home in Dubai: Swedish", "abu-dhabi", "Massage at home in Abu Dhabi: Swedish"],
  ["Massage at home in Dubai", "dubai", "Massage at home in Dubai"],
  ["Bed space in Bur Dubai and Dubai Marina", "abu-dhabi", "Bed space in Bur Dubai and Dubai Marina"],
  ["Dubai Metro and Dubai Municipality", "sharjah", "Dubai Metro and Dubai Municipality"],
  ["Rent a car in Dubai, Abu Dhabi or Sharjah", "abu-dhabi", "Rent a car in Dubai, Abu Dhabi or Sharjah"],
];
for (const [text, id, want] of city) assert.equal(cityText(text, id), want);

assert.equal(new Set(COUNTRIES.map((c) => c.iso)).size, COUNTRIES.length, "a country is listed twice");
for (const [n, iso] of [["+971501234567", "AE"], ["+447700900123", "GB"], ["+919812345678", "IN"], ["+14155550123", "US"], ["+18765550123", "JM"], ["+77011234567", "RU"], ["+2348012345678", "NG"]]) assert.equal(countryOf(n), iso, n);
assert.equal(countryOf("+14165550123", "CA"), "CA");
assert.equal(countryOf("+77011234567", "KZ"), "KZ");
assert.equal(cleanNational("44", "07700900123"), "7700900123");
assert.equal(cleanNational("39", "0612345678"), "0612345678");
console.log("city and phone rules ok");
