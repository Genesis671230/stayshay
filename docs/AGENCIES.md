# Agencies: listings that stay up to date

Public page `/agencies`, private page `/agency/<id>?t=<token>`, admin page `/admin/agencies`. Data: `agencies.json`.

1. An agency asks on `/agencies` (saved as pending) or the team adds it in Admin → Agencies (live at once).
2. **With an XML file:** the 5-minute followups cron reads each live agency's file every 15 minutes (`lib/agencies.ts`, reader in `lib/feed.ts`). Property Finder style and Bayut / dubizzle style are read. Sales, daily rents, offices and unknown areas are left out.
3. **Without a file:** send the private link. They tap Free or Taken, or type a new monthly rent.

Rules
- New homes are `pending_review`. Price changes and taken homes go live at once.
- A yearly rent is shown per month, with the yearly figure as the first line of the text.
- A home that leaves the file is marked rented (`feedWas` keeps its old status) and comes back if it returns. One marked taken by hand stays taken.
- An empty file, or one where more than 70% of six or more homes vanish at once, changes nothing and sends one alert.
- 8 new homes a run, 80 an agency, 6 photos a home: the server disk is small.
- Deposit and agent's fee are not in these files: `termsAsk` makes the site say "Ask", never "None".
- File links are checked so they can only reach public addresses.
