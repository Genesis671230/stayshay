#!/usr/bin/env bash
# Send a text file to the founder's Telegram (plain text, split into 3,900-char parts).
#   notify.sh <file>
set -euo pipefail
F=${1:?file}
: "${TELEGRAM_BOT_TOKEN:?}" "${TELEGRAM_CHAT_ID:?}"
python3 - "$F" <<'PY'
import sys, json, os, urllib.request
t = open(sys.argv[1], encoding="utf8").read()
tok, chat = os.environ["TELEGRAM_BOT_TOKEN"], os.environ["TELEGRAM_CHAT_ID"]
for i in range(0, len(t), 3900):
    body = json.dumps({"chat_id": chat, "text": t[i:i+3900], "disable_web_page_preview": True}).encode()
    req = urllib.request.Request(f"https://api.telegram.org/bot{tok}/sendMessage", body, {"content-type": "application/json"})
    urllib.request.urlopen(req, timeout=20).read()
PY
