import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import type { Area } from "@stayshay/core";
import { parseFeed } from "./feed.ts";

const areas = JSON.parse(readFileSync(new URL("../../../packages/core/src/data/areas.json", import.meta.url), "utf8")) as Area[];

const pf = `<?xml version="1.0"?><list last_update="x" listing_count="5">
<property><reference_number>A1</reference_number><offering_type>RR</offering_type><property_type>AP</property_type><price><yearly>60000</yearly></price><city>Dubai</city><community>Jumeirah Village Circle (JVC)</community><property_name>Tower X</property_name><title_en><![CDATA[Bright home near park]]></title_en><description_en><![CDATA[Nice <br/> place]]></description_en><bedroom>1</bedroom><furnished>Yes</furnished><photo><url last_update="1">https://x.com/1.jpg</url><url>https://x.com/2.jpg</url></photo></property>
<property><reference_number>A2</reference_number><offering_type>RS</offering_type><property_type>AP</property_type><price>900000</price><community>Dubai Marina</community></property>
<property><reference_number>A3</reference_number><offering_type>CR</offering_type><property_type>OF</property_type><price><yearly>90000</yearly></price><community>Deira</community></property>
<property><reference_number>A4</reference_number><offering_type>RR</offering_type><property_type>AP</property_type><price><yearly>80000</yearly><monthly>7000</monthly></price><community>Dubai Marina</community><bedroom>studio</bedroom><title_en>Sea view</title_en><photo><url>https://x.com/3.jpg</url></photo></property>
<property><reference_number>A5</reference_number><offering_type>RR</offering_type><property_type>AP</property_type><price><yearly>50000</yearly></price><community>Nowhere Land</community></property></list>`;
const bayut = `<Properties><Property><Property_Ref_No>B1</Property_Ref_No><Property_purpose>Rent</Property_purpose><Property_Type>Apartment</Property_Type><Property_Status>live</Property_Status><City>Dubai</City><Locality>Deira</Locality><Sub_Locality></Sub_Locality><Property_Title>Studio by the metro</Property_Title><Property_Description>Ok</Property_Description><Bedrooms>-1</Bedrooms><Price>3500</Price><Rent_Frequency>Monthly</Rent_Frequency><Furnished>Yes</Furnished><Images><Image>https://x.com/a.jpg</Image></Images></Property>
<Property><Property_Ref_No>B2</Property_Ref_No><Property_purpose>Rent</Property_purpose><Property_Type>Apartment</Property_Type><Property_Status>deleted</Property_Status><Locality>Deira</Locality><Price>40000</Price></Property>
<Property><Property_Ref_No>B3</Property_Ref_No><Property_purpose>Rent</Property_purpose><Property_Type>Apartment</Property_Type><Locality>Deira</Locality><Price>300</Price><Rent_Frequency>Daily</Rent_Frequency></Property></Properties>`;

test("Property Finder layout: yearly rent, monthly rent, sales and offices", () => {
  const r = parseFeed(pf, areas);
  assert.deepEqual(r.refs, ["A1", "A2", "A3", "A4", "A5"]);
  assert.deepEqual(r.homes.map((h) => h.ref), ["A1", "A4"]);
  const [a, b] = r.homes;
  assert.equal(a.priceAed, 5000);
  assert.equal(a.yearlyAed, 60000);
  assert.match(a.title, /^1BHK apartment: Bright home/);
  assert.match(a.description, /AED 60,000 a year/);
  assert.equal(a.photos.length, 2);
  assert.equal(a.furnished, true);
  assert.equal(b.priceAed, 7000);
  assert.equal(b.areaSlug, "dubai-marina");
  assert.match(b.title, /^Studio: Sea view/);
  assert.equal(r.skipped.sale, 1);
  assert.equal(r.skipped.notHome, 1);
  assert.equal(r.skipped.noArea, 1);
});
test("Bayut layout: monthly rent, deleted homes and daily rents", () => {
  const r = parseFeed(bayut, areas);
  assert.deepEqual(r.refs, ["B1", "B3"]);
  assert.equal(r.homes.length, 1);
  assert.equal(r.homes[0].priceAed, 3500);
  assert.equal(r.homes[0].areaSlug, "deira");
  assert.equal(r.skipped.daily, 1);
});
test("a file that is not a feed gives nothing", () => assert.equal(parseFeed("<html><body>Hi</body></html>", areas).refs.length, 0));
