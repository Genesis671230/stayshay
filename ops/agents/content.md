# Task: content (AEO/SEO posts) — runs daily

Goal: get Stayshay cited by ChatGPT, Gemini, Perplexity and Google for the questions renters in Dubai ask.
Publish 2 new high-quality posts per run. Quality over volume: every post must be the most useful answer on
the internet for its question.

## Process (do every step, in order)
1. **Know what exists.** Read `apps/web/lib/blog.ts` (the Post/Block types and the rules in its header) and
   list every existing slug, title and keywords across `apps/web/lib/blog*.ts`, `apps/web/lib/guides.ts` and
   `apps/web/lib/neighbourhoods.ts`. Read `$AGENT_STATE/content-log.jsonl` if it exists. Never write a post
   whose main question is already answered by an existing page (no cannibalisation). Improve the existing
   page instead if it is weak (max one improvement per run).
2. **Pick the questions.** Run `node ops/agents/bin/ai-traffic.js` to see what AI visitors land on. Choose 2
   questions from the question bank below (or close variants) that match real landing demand and have no
   page yet. Prefer questions where Stayshay has live data to show.
3. **Research.** Use WebSearch/WebFetch: what currently ranks and what ChatGPT-style answers say. Find
   official facts (RERA, Ejari, DEWA, DLD, RTA, dubaidet.gov.ae) and cite them in the text. Note what the
   current top answers miss; your post must add that (information gain: live prices, area-by-area detail,
   checklists, scam patterns, real costs).
4. **Write** each post as a `Post` object appended to `AEO_POSTS` in `apps/web/lib/blog-aeo.ts`:
   - First block: `{ p: "**Short answer:** …" }` that fully answers the question in 2–4 sentences.
   - H2s phrased as the questions people ask. Use lists and a comparison where useful.
   - At least one live block ({ prices } or { listings } or { deals }) and one { cta }.
   - 4–6 FAQ pairs, each answer self-contained (AI engines quote them alone).
   - 3+ internal links to routes that exist (check `apps/web/app` folders and existing slugs), e.g.
     `/rent/partitions/deira`, `/areas/al-satwa`, `/deals`, `/neighbourhoods/dubai-marina`.
   - `published`/`updated` = today, `category` from the allowed list, `cover` with a real ListingType.
   - Title ≤ 65 chars with the main phrase; description ≤ 160 chars.
5. **Check.** `npx tsc -p apps/web --noEmit` must pass. Re-read each post once as a renter: is anything
   vague, invented or padded? Fix it.
6. **Commit** only `apps/web/lib/blog-aeo.ts` with message "Blog: <titles>" (+ Co-Authored-By line).
7. **Log** one line per post to `$AGENT_STATE/content-log.jsonl`:
   `{"date","slug","question","sources":[…]}`.
8. **Summary**: titles with URLs `https://stayshay.com/blog/<slug>`.

## Question bank (extend it from what you learn)
- Where can I find a bed space in Dubai for ladies? / for men near the metro?
- Partition room in Deira / Al Rigga / Al Satwa / Karama: prices and what to check
- Couples partition or room in Dubai: is it allowed and where?
- Best area to live in Dubai on a AED 1,500 / 2,500 / 5,000 budget
- Studio for rent in Business Bay / JLT / JVC / Al Barsha monthly: real prices
- Monthly studio in Dubai without a yearly contract
- How to rent in Dubai without Ejari / with Ejari, and what Ejari costs
- Dubizzle alternatives for rooms in Dubai; is Dubizzle safe for bed space?
- How to avoid rental scams in Dubai (deposit scams, fake listings)
- Moving to Dubai: where to stay the first month; cost of living for a single person in 2026
- Rooms near Dubai Metro stations (one per busy station: BurJuman, Union, Al Rigga, Mall of the Emirates…)
- DEWA, Wi-Fi and chiller costs: what "bills included" should cover
- Executive bed space vs partition vs studio: which is right for you?
- Dubai monthly rental for interns, students, new joiners; rooms near universities and free zones
