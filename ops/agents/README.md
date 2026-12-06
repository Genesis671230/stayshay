# Stayshay growth agents (Claude Code on the server, overnight)

| Agent | When (Dubai time) | What it does | Ships |
|---|---|---|---|
| `content` | daily 03:00 | 2 AEO posts for the questions ChatGPT visitors ask, live price blocks, FAQs | commits `lib/blog-aeo.ts`, runner pushes + deploys |
| `outreach` | Mon–Fri 04:30 | 10 new feature/listicle/press/directory targets, personalised pitches | drafts (or sends if autosend on) |
| `supply` | Mon–Fri 06:00 | researches 15 management companies from the Dubai list, scores A/B/C, drafts email + WhatsApp | drafts (or emails A-leads if autosend on) |

Every run ends with a Telegram message to the founder (summary, links, one-tap mailto / wa.me links).
Instructions: `context.md` (shared rules) + `<task>.md`. Edit them like you'd coach a new hire; the next run
uses the new version (the runner resets to `origin/main` first).

## Server layout
- `~/workspace/stayshay-agents` — separate clone the agents work in (pushes with a write deploy key).
- `~/workspace/stayshay-data/agents/` — private state: logs, `outreach.jsonl`, `supply.jsonl`,
  `content-log.jsonl`, `supply/management-companies.csv` (never in git: the repo is public), `agent.env`.
- Claude Code uses `ANTHROPIC_API_KEY` from `apps/web/.env` (billed to that key), or your Claude plan if
  `CLAUDE_CODE_OAUTH_TOKEN=<token from \`claude setup-token\`>` is in `agent.env`.

## Turn on autosend (off by default)
Create `~/workspace/stayshay-data/agents/agent.env`:
```
OUTREACH_AUTOSEND=1
SMTP_URL=smtps://smtp.gmail.com:465
SMTP_USER=hello@stayshay.com
SMTP_PASS=<app password>
SMTP_FROM=Stayshay <hello@stayshay.com>
OUTREACH_DAILY_MAX=20
```
Use a dedicated mailbox on the stayshay.com domain with SPF/DKIM set, not a personal Gmail.

## Run one now
`ssh qumak-ec2 'bash ~/workspace/stayshay-agents/ops/agents/bin/run.sh content'`

## Local work and agents together
Agents push to `main`. Before pushing from the Mac, always `git pull --rebase`.
