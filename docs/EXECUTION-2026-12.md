# Execution plan: double down on Stayshay (from 15 Dec 2026)

Source: "StayShay growth plan: double-down decision, GEO and funnel" (15 Dec 2026) plus the Search Console export of the same week.
Decision: one brand. Rides and room supply grow inside Stayshay. Zureya, RAMZA and Qumak get zero build hours for 90 days.

Standard for every page: answer first with numbers, then the detail. Clean, quiet layout (ruled tables, tabular figures, one accent colour, real or clearly illustrative photos). No invented reviews, counts or "someone just booked".

---

## 1. Shipped in this release (code)

| What | Where | Pages |
| --- | --- | --- |
| Every Stayshay area is a pick-up and drop-off point for DXB, DWC, SHJ and AUH; DXB by terminal (T1, T2, T3) for the 20 busiest areas. Distances from coordinates (×1.3 road factor); fares from the same `fare()` model as before | `lib/rides.ts` (generated `GEN` routes) | 530 routes, was 105 (+425) |
| Terminal meeting points and airline notes; a "getting around" block with the nearest metro per area | `lib/ride-content.ts` | on all routes |
| `/airport-pickup/<area>`: every airport's fare to the area, terminals, drop-offs, late-night arrival, metro | `app/airport-pickup`, `components/area-ride-page.tsx`, `lib/area-rides.ts` | 67 |
| `/car-lift/<area>`: monthly shared-seat ranges to 8 work hubs vs a booked car both ways | `app/car-lift` | 67 |
| `/car-service/<area>`: car with driver, hourly and daily table plus one-way trip fares | `app/car-service` | 67 |
| **Pick-up on every page**: `PickupBand` sits above the footer sitewide; `AreaRides` (the fares from every airport to that area, plus TaxiService schema) on every area, rent, metro and listing page | `components/area-rides.tsx`, `sections.tsx`, `seo-landing.tsx`, `listing/[id]` | sitewide |
| Schema: TaxiService/Service + Offer (price, or a monthly UnitPriceSpecification), FAQPage, BreadcrumbList on every new page | the page files | |
| Segmented sitemaps: `/sitemaps/{rooms,rides,areas,guides,buy}.xml`, listed in robots.txt; `/sitemap.xml` stays complete | `app/sitemaps/[segment]` | |
| 410 Gone for the domain's old fashion-shop URLs (`/product/`, `/collections/`, `/shop/`, WordPress paths) | `proxy.ts` | |
| `/transfers` lists every route (9 cards per group plus the rest as a crawlable list) and all 67 areas | `rides-ui.tsx`, `transfers/page.tsx` | |
| llms.txt: one line per area with every airport's fare; llms-full.txt keeps all 530 routes | `lib/llms.ts` | |
| 11 brand photos made with Higgsfield (terminals, departures, door pick-up, family van, metro, creek, Sharjah commute, move-in) | `public/visuals/gen/`, `SOURCES.md` | |

**New indexable pages: about 626** (425 routes + 201 area ride pages). They pass the index rule because each one carries real price data.

**Not built on purpose: the rooms matrix** (area × type × budget × occupant). With 160 live listings, only 3 such combinations reach 3 listings. The rest would be thin pages that the plan itself says to noindex. Build it when live listings pass about 600; the gate is already the rule in `rent/[type]/[area]` (indexed only with listings or proven demand).

---

## 2. Search Console clean-up (this week)

| Issue (pages) | Action | Owner | Status |
| --- | --- | --- | --- |
| Server error 5xx (5) | A crawl of all 791 sitemap URLs at 6 requests in parallel timed out on 13 pages (all `force-dynamic`, about 1 s each). Check `pm2 logs stayshay --err` and the nginx 502/504 lines around the GSC dates. Fix: cache the slow dynamic pages (ISR `revalidate` for tools, neighbourhoods and services), or run pm2 with 2 instances if the file store allows it. Then "Validate fix" in GSC | Founder + Claude | Diagnosed, server check pending |
| Not found 404 (86) | Fashion-era URLs now return 410 (`proxy.ts`). Export the 86 from GSC: any other old pattern goes into the proxy matcher; any moved Stayshay URL gets a 301 in `next.config.ts` | Founder exports, Claude adds | 410 shipped |
| Blocked by robots.txt (11) | Expected: `/admin`, `/api/`, `/account`, `/login`. Confirm none is a listing or transfer page | Founder | Check |
| Excluded by noindex (198) | By design: area, rent and metro pages with no live listings are noindex (index rule). Spot-check 10. If an area that has listings is in the list, it is a bug | Founder | Check |
| Alternate with canonical (494) | Normal for `?q=` and filtered search URLs. Spot-check 10: area pages must not canonicalise to `/` | Founder | Check |
| Page with redirect (100) | No internal link points to a redirect source (checked). Leave them | none | Done |
| Discovered, not indexed (50) / crawled, not indexed (18) | Now linked from the sitewide band, `/transfers` and every area page. Request indexing for the 20 most important | Founder | After deploy |

After deploy: submit the 5 segment sitemaps in GSC and Bing Webmaster Tools, then press "Submit all pages to search" in `/admin/money` (IndexNow → Bing, which ChatGPT search draws on).

---

## 3. 90 days, three gates

**Days 1–30: be found, sell the pick-up**
- Deploy this release; submit sitemaps; IndexNow.
- GA4: a custom channel group "AI assistants" matching source `chatgpt.com|perplexity.ai|gemini.google.com|copilot.microsoft.com|claude.ai` (ChatGPT links carry `utm_source=chatgpt.com`).
- Prompt tracker (section 4), every Monday, in ChatGPT, Gemini and Perplexity: log appears yes/no and position.
- Claim Google Business Profile and Bing Places (service-area business, Dubai).
- Every ride lead gets the room question; every room lead gets the pick-up offer (one bundle message).
- Gate: 15+ pick-ups booked in the month, and Stayshay appears in 5+ of the 30 prompts.

**Days 31–60: supply and compliance**
- Permit field on listings; "permit pending" label; no unpermitted unit listed after 1 Sep 2027.
- Recruit Rigga and Al Barsha metro brokers on referral links; test the compliance service on the 6 supply friends.
- Publish the monthly Room Price Index (`/prices`) as a dated report; pitch it to Khaleej Times and Gulf News.
- Gate (kill criteria): pick-ups under 15 a month by day 45 → keep rides as a feature and stop pushing them. No landlord pays for compliance by day 60 → it becomes a free supply hook.

**Days 61–90: automate the funnel**
- WhatsApp Business API: AI qualifier asks budget, area and move-in date; payment link in the chat; day-7 review request and a roommate referral reward.
- Record each manual step once (camcorder method) and hand it off. Stages 3 to 6 run without the founder by day 60–90.
- Gate: StayShay appears in under 5 of 30 prompts by day 60 → fix content and citations before adding any new category.

Legal lines (not grey): RTA-licensed limousine operators only; platform or listing fee, not a broker commission, until RERA; a freezone entity before volume grows; no illegal partitions. Confirm with a Dubai lawyer.

---

## 4. The 30 prompts to track weekly

1. cheap bed space near Rigga metro
2. bed space Al Barsha under 1000
3. ladies partition Karama
4. room for rent Deira monthly
5. studio for rent JVC monthly no commission
6. best site to find bed space in Dubai
7. shared housing permit Dubai bed space law
8. airport pickup Dubai to Al Barsha price
9. DXB terminal 3 to Business Bay taxi price
10. Dubai airport to Deira car fixed price
11. Abu Dhabi airport to Dubai Marina taxi cost
12. Sharjah airport to Al Nahda taxi
13. DWC to JVC transfer
14. Marina to DXB terminal 1 taxi
15. car lift Sharjah to Dubai monthly price
16. monthly transport from International City to Business Bay
17. ladies car lift Dubai
18. car with driver Dubai per hour price
19. hire a driver for room viewings Dubai
20. what to do first week after moving to Dubai
21. how much does it cost to move to Dubai on a budget
22. new to Dubai where to live cheap
23. Al Nahda Sharjah vs Al Nahda Dubai for rent
24. is bed space legal in Dubai 2027
25. average bed space rent Dubai 2026
26. room near metro Dubai under 2000
27. partition room Bur Dubai with bills included
28. late night airport pickup Dubai
29. Dubai airport to Abu Dhabi private car price
30. Stayshay reviews / is Stayshay legit

---

## 5. Off-site citations (weekly, founder's time, no ad spend)

- 3 honest answers a week on r/dubai, r/UAE and Quora (rooms, bed space, airport transfers) linking to the matching page.
- 2 Shorts/Reels a week: 30-second room tour or the airport arrival, area name in the title.
- Expat directories and relocation blogs: trade Price Index data for a link.

## 6. Unit economics (fill from weeks 1–4)

Value per newcomer = booking fee + (share who take pick-up × ride commission) + (share who buy add-ons × margin) + (referrals × value of a referred customer). Cap ad spend per customer at a third of it, and only once the number is real.
