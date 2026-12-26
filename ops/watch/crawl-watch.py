#!/usr/bin/env python3
"""
Daily crawl + AI-traffic watchdog (cron, 05:30 Dubai). Sends a Telegram alert when yesterday fell more than 40%
below the 7-day average for any AI/search crawler or traffic source.

Why: on 18 Dec 2026 OAI-SearchBot dropped from ~12k to ~500 hits a day and ChatGPT visitors fell by two thirds,
and nobody noticed for two days. Reads nginx logs (bots) and the Stayshay beacon (humans). Prints the table either way.
"""
import collections, datetime, glob, gzip, json, os, re, subprocess, urllib.parse, urllib.request

HOME = os.path.expanduser("~")
DATA = os.path.join(HOME, "workspace/stayshay-data")
ENV = os.path.join(HOME, "workspace/stayshay/apps/web/.env")
BOTS = {"OAI-SearchBot": "oai-searchbot", "ChatGPT-User": "chatgpt-user", "GPTBot": "gptbot", "Googlebot": "googlebot",
        "Bingbot": "bingbot", "PerplexityBot": "perplexitybot", "Claude": "claude"}
DROP = 0.40
today = datetime.date.today()
days = [today - datetime.timedelta(d) for d in range(8, 0, -1)]  # 8 full days, yesterday last
keys = {d.strftime("%d/%b/%Y"): d for d in days}

bots = collections.defaultdict(collections.Counter)
rsc = collections.Counter()
for f in sorted(glob.glob("/var/log/nginx/access.log*")):
    try:
        opener = gzip.open if f.endswith(".gz") else open
        out = subprocess.run(["sudo", "-n", "zcat" if f.endswith(".gz") else "cat", f], capture_output=True, text=True, errors="ignore").stdout
    except Exception:
        continue
    for line in out.splitlines():
        m = re.search(r"\[(\d\d/\w\w\w/\d{4}):", line)
        if not m or m.group(1) not in keys:
            continue
        low = line.lower()
        for name, ua in BOTS.items():
            if ua in low:
                bots[name][keys[m.group(1)]] += 1
                if name == "OAI-SearchBot" and "_rsc=" in line:
                    rsc[keys[m.group(1)]] += 1
                break


def group(ref):
    r = (ref or "direct").lower()
    for k, g in (("chatgpt", "ChatGPT visits"), ("openai", "ChatGPT visits"), ("perplexity", "Perplexity visits"), ("google", "Google visits"), ("bing", "Bing visits")):
        if k in r:
            return g
    return "Other visits"


people = collections.defaultdict(collections.Counter)
for d in days:
    p = os.path.join(DATA, "visits", f"{d.isoformat()}.jsonl")
    seen = set()
    if not os.path.exists(p):
        continue
    for line in open(p, errors="ignore"):
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if (e.get("device") or "").startswith("Unknown · browser"):
            continue  # Cloudflare AI Search crawler, logged as a visitor until 26 Dec 2026
        if e.get("path") and e.get("sid") not in seen:
            seen.add(e["sid"])
            people[group(e.get("ref"))][d] += 1
            people["All visits"][d] += 1

leads = collections.Counter()
try:
    for x in json.load(open(os.path.join(DATA, "leads.json"))):
        d = datetime.date.fromisoformat(x["createdAt"][:10])
        if d in days:
            leads[d] += 1
except Exception:
    pass

rows, alerts = [], []
y = days[-1]
for name, series in [*bots.items(), *people.items(), ("Leads", leads)]:
    base = sum(series[d] for d in days[:-1]) / 7
    now = series[y]
    rows.append(f"{name}: {now} (7-day avg {base:.0f})")
    if base >= 20 and now < base * (1 - DROP):
        alerts.append(f"⚠️ {name}: {now} yesterday vs {base:.0f}/day average ({(1 - now / base) * 100:.0f}% down)")
if rsc[y] > 500:
    alerts.append(f"⚠️ OAI-SearchBot hit {rsc[y]} ?_rsc= URLs yesterday: the prefetch crawl trap is back (check robots.txt)")

print(f"Crawl watch {y}:\n" + "\n".join(rows))
if alerts:
    env = dict(l.strip().split("=", 1) for l in open(ENV) if "=" in l and not l.startswith("#"))
    text = f"Stayshay crawl watch, {y}\n" + "\n".join(alerts) + "\n\nAll:\n" + "\n".join(rows)
    data = urllib.parse.urlencode({"chat_id": env.get("TELEGRAM_CHAT_ID", ""), "text": text}).encode()
    try:
        urllib.request.urlopen(f"https://api.telegram.org/bot{env.get('TELEGRAM_BOT_TOKEN', '')}/sendMessage", data, timeout=20)
        print("alert sent")
    except Exception as e:
        print("telegram failed:", e)
