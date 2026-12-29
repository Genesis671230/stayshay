// The city switch and the phone field: the two rules every page and form depends on.
import assert from "node:assert/strict";
import { cityText, emirateFrom } from "../apps/web/lib/city-data.ts";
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

for (const [g, want] of [
  [{ city: "Dubai", region: "Dubayy", country: "United Arab Emirates" }, "dubai"],
  [{ city: "Sharjah", region: "Ash Shariqah", country: "UAE" }, "sharjah"],
  [{ city: "Ajman", region: "Imarat ‘Ajman", country: "United Arab Emirates" }, "ajman"],
  [{ city: "Ras Al Khaimah", region: "Raʼs al Khaymah" }, "ras-al-khaimah"],
  [{ region: "Ra's al Khaymah" }, "ras-al-khaimah"],
  [{ region: "Al Fujayrah" }, "fujairah"],
  [{ region: "Umm al Qaywayn" }, "umm-al-quwain"],
  [{ city: "Umm Al Quwain" }, "umm-al-quwain"],
  [{ city: "Al Ain City", region: "Abu Dhabi" }, "abu-dhabi"],
  [{ city: "Al Ain City", region: "Abu Zaby" }, "abu-dhabi"],
  [{ city: "Mumbai", region: "Maharashtra", country: "India" }, ""],
  [{ country: "UAE" }, ""],
]) assert.equal(emirateFrom(g), want, JSON.stringify(g));

assert.equal(new Set(COUNTRIES.map((c) => c.iso)).size, COUNTRIES.length, "a country is listed twice");
for (const [n, iso] of [["+971501234567", "AE"], ["+447700900123", "GB"], ["+919812345678", "IN"], ["+14155550123", "US"], ["+18765550123", "JM"], ["+77011234567", "RU"], ["+2348012345678", "NG"]]) assert.equal(countryOf(n), iso, n);
assert.equal(countryOf("+14165550123", "CA"), "CA");
assert.equal(countryOf("+77011234567", "KZ"), "KZ");
assert.equal(cleanNational("44", "07700900123"), "7700900123");
assert.equal(cleanNational("39", "0612345678"), "0612345678");
console.log("city and phone rules ok");
