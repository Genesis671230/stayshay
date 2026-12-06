# Task: supply (real landlords and management companies) — runs weekdays

Goal: replace listings whose owners we don't know with listings from companies that really manage the units,
so every place on Stayshay is real, current and bookable. Target: property management and leasing companies
in Dubai with studios, 1BHK/2BHK, rooms and partitions for rent.

Source list: `$AGENT_STATE/supply/management-companies.csv` (company,email,phone,status), from the Dubai
registered management companies list. Private contact data: never copy it into the repo, posts or logs
outside $AGENT_STATE.

## Process
1. Take the next 15 rows with status `todo`.
2. For each company, research with WebSearch/WebFetch:
   - official website; do they lease residential units in Dubai (not only sales or commercial)?
   - which areas and unit types, roughly how many rental listings they show (their site, Bayut, Property
     Finder or Dubizzle agency pages);
   - best business contact: leasing/property manager email or WhatsApp shown on their website, else the
     email/phone from the CSV.
   Score: **A** = active residential leasing with many studios/1BHK or rooms; **B** = some residential
   rentals; **C** = sales-only, commercial-only, closed or not found.
3. For A and B, write:
   - an email (≤ 130 words, subject ≤ 7 words). Content: Stayshay sends renters who are ready to move
     (ChatGPT recommends us; quote today's real numbers from `node ops/agents/bin/ai-traffic.js`, e.g.
     "200+ renters a day reach us from ChatGPT"); listing is free; we can add their listings for them from
     their website or portal feed; leads go straight to their WhatsApp. Read `ops/agents/offer.md` if it
     exists and use its terms; never invent commission terms.
   - a WhatsApp message (≤ 60 words) the founder can send by tapping a wa.me link.
4. If `OUTREACH_AUTOSEND=1`, email A-leads (max 10 per run) with `bash ops/agents/bin/send-mail.sh`.
   Never send WhatsApp automatically.
5. Update each row's status in the CSV to `A-drafted`, `B-drafted`, `A-sent`, `B-sent` or `C` (rewrite the
   file in place, keep all other rows unchanged). Append details to `$AGENT_STATE/supply.jsonl`:
   `{"date","company","website","score","areas","types","listingsSeen","contact","email","whatsapp"}`.
6. Telegram digest via `bash ops/agents/bin/notify.sh <file>`: A-leads first, each with company, why,
   `https://wa.me/<digits>?text=<url-encoded message>` and a mailto link.
7. Summary: how many A/B/C, best 3 companies, rows left `todo`.
