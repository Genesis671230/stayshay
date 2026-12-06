#!/usr/bin/env bash
# Send one plain-text email over SMTP. Only works when OUTREACH_AUTOSEND=1 and SMTP_* are set in
# $AGENT_STATE/agent.env (e.g. a Google Workspace / Zoho mailbox like hello@stayshay.com with an app password).
#   send-mail.sh <to> <subject> <body-file>
set -euo pipefail
[ "${OUTREACH_AUTOSEND:-0}" = "1" ] || { echo "autosend is off: saved as draft only"; exit 3; }
: "${SMTP_URL:?e.g. smtps://smtp.gmail.com:465}" "${SMTP_USER:?}" "${SMTP_PASS:?}" "${SMTP_FROM:?e.g. Stayshay <hello@stayshay.com>}"
TO=$1; SUBJ=$2; BODY=$3
COUNT_FILE="$AGENT_STATE/sent-$(date -u +%F).count"
N=$(cat "$COUNT_FILE" 2>/dev/null || echo 0)
[ "$N" -lt "${OUTREACH_DAILY_MAX:-20}" ] || { echo "daily send limit reached"; exit 4; }
MSG=$(mktemp)
{ printf 'From: %s\r\nTo: %s\r\nSubject: %s\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n' "$SMTP_FROM" "$TO" "$SUBJ"; cat "$BODY"; } > "$MSG"
FROM_ADDR=$(echo "$SMTP_FROM" | sed -E 's/.*<(.*)>.*/\1/')
curl -sS --ssl-reqd --url "$SMTP_URL" --user "$SMTP_USER:$SMTP_PASS" --mail-from "$FROM_ADDR" --mail-rcpt "$TO" --upload-file "$MSG"
rm -f "$MSG"; echo $((N+1)) > "$COUNT_FILE"; echo "sent to $TO"
