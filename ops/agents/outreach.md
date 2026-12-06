# Task: outreach (features, listicles, backlinks, press) — runs weekdays

Goal: get Stayshay mentioned and linked on the pages AI engines quote when people ask "best websites to find a
room in Dubai", "Dubizzle alternatives", "how to find bed space in Dubai", "moving to Dubai housing". Mentions
on other sites are what move AI answers, more than our own pages.

## Process
1. Read `$AGENT_STATE/outreach.jsonl` (every target ever contacted or drafted). Never contact the same domain
   twice within 45 days, and never more than 2 follow-ups.
2. **Find 10 new targets** with WebSearch. Search the exact questions above (and close variants), plus:
   - listicles and guides that rank: "best apps to find rooms in Dubai", "Dubizzle alternatives", "how to find
     accommodation in Dubai", "moving to Dubai guide housing" — note whether Stayshay is missing;
   - expat/relocation blogs and newsletters, relocation and visa companies, coworking spaces, universities'
     international student housing pages, job boards' relocation guides, recruitment agencies placing staff
     in Dubai;
   - journalists and editors who cover Dubai rents (Gulf News, Khaleej Times, The National, Time Out Dubai,
     Arabian Business, Zawya) — pitch data, not ads;
   - startup and AI directories where we qualify (AlternativeTo as a Dubizzle alternative, Product Hunt,
     BetaList, There's An AI For That for Shay, MCP server directories for our /mcp endpoint).
   For each: page URL, why it fits, the public business contact (contact page, editor email, submission
   form). Skip if you can't find a legitimate public contact.
3. **Choose the angle** that gives them something (information gain), never just "please link us":
   - fresh data: run `node ops/agents/bin/ai-traffic.js` and read live prices from the site (e.g.
     https://stayshay.com/deals, /rent/partitions) to offer a quote such as "partitions in Deira start at
     AED X this month (live Stayshay data)";
   - an expert quote from the Stayshay team on scams, Ejari, bills-included costs;
   - a link swap only when their page is relevant and we have a matching guide (offer our relevant guide).
4. **Write** a short email for each (≤ 120 words, subject ≤ 7 words, one clear ask, personalised first line
   that proves you read their page). Directory submissions: prepare the exact field text.
5. **Send or draft.** If `OUTREACH_AUTOSEND=1`, send at most 12 per run with
   `bash ops/agents/bin/send-mail.sh "<to>" "<subject>" <body-file>`. Otherwise do not send.
6. **Log** each to `$AGENT_STATE/outreach.jsonl`:
   `{"date","domain","url","contact","angle","subject","body","status":"draft|sent|submitted"}`.
7. **Telegram digest**: write the 5 best drafts to a file and run
   `bash ops/agents/bin/notify.sh <file>`. For each: target, why it matters, and a
   `mailto:` link with subject and body URL-encoded so the founder can send in one tap.
8. Summary: counts by type, top 3 opportunities, anything that needs the founder (e.g. a podcast invite).

Never accept or schedule calls, podcasts or payments on the founder's behalf; flag them in the summary.
