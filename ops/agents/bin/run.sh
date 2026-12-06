#!/usr/bin/env bash
# Runs one Stayshay growth agent headless with Claude Code, then ships what it committed.
#   run.sh content|outreach|supply
# Cron (server, UTC): see ops/agents/README.md. One agent at a time (flock). Output goes to Telegram.
set -uo pipefail
TASK=${1:?task}
export PATH=$HOME/.nvm/versions/node/v24.21.0/bin:$HOME/.local/bin:$PATH
AGENT_DIR=$HOME/workspace/stayshay-agents   # separate clone that can push (deploy key)
LIVE_DIR=$HOME/workspace/stayshay           # what pm2 serves
export STAYSHAY_DATA_DIR=/home/ubuntu/workspace/stayshay-data
export AGENT_STATE=$STAYSHAY_DATA_DIR/agents
mkdir -p "$AGENT_STATE/logs"
LOG="$AGENT_STATE/logs/$TASK-$(date -u +%F-%H%M).log"
exec 9>/tmp/stayshay-agent.lock
flock -n 9 || { echo "another agent is running"; exit 0; }
exec > >(tee -a "$LOG") 2>&1

set -a; . "$LIVE_DIR/apps/web/.env"; [ -f "$AGENT_STATE/agent.env" ] && . "$AGENT_STATE/agent.env"; set +a
NOTIFY="$AGENT_DIR/ops/agents/bin/notify.sh"

cd "$AGENT_DIR" || exit 1
git fetch -q origin && git checkout -q main && git reset -q --hard origin/main
# Dependencies for the typecheck, only when the lockfile changed.
LOCK=$(sha1sum package-lock.json | cut -c1-12)
if [ "$(cat .deps-lock 2>/dev/null)" != "$LOCK" ]; then
  npm ci -w @stayshay/web -w @stayshay/core --include-workspace-root --no-audit --no-fund --loglevel=error && echo "$LOCK" > .deps-lock
fi
BEFORE=$(git rev-parse HEAD)

case "$TASK" in
  content) MODEL=${CONTENT_MODEL:-claude-opus-5-5} ;;
  *)       MODEL=${AGENT_MODEL:-claude-sonnet-5-5} ;;
esac

# A Claude subscription token (`claude setup-token`, saved as CLAUDE_CODE_OAUTH_TOKEN in agent.env) wins over the API key.
SUMMARY=$(timeout 75m env ${CLAUDE_CODE_OAUTH_TOKEN:+-u ANTHROPIC_API_KEY} claude -p "$(cat ops/agents/$TASK.md)

Today is $(date -u +%F). AGENT_STATE=$AGENT_STATE. OUTREACH_AUTOSEND=${OUTREACH_AUTOSEND:-0}." \
  --append-system-prompt "$(cat ops/agents/context.md)" \
  --model "$MODEL" --max-turns 80 \
  --allowedTools "Read" "Write" "Edit" "Glob" "Grep" "WebSearch" "WebFetch" \
    "Bash(npx tsc:*)" "Bash(git status:*)" "Bash(git diff:*)" "Bash(git add:*)" "Bash(git commit:*)" "Bash(git log:*)" \
    "Bash(node ops/agents/bin/:*)" "Bash(bash ops/agents/bin/:*)" "Bash(ls:*)" "Bash(cat:*)" "Bash(head:*)" "Bash(tail:*)" "Bash(wc:*)" "Bash(date:*)" \
  2>&1 | tail -c 3500)
echo "$SUMMARY"

SHIPPED=""
if [ "$(git rev-parse HEAD)" != "$BEFORE" ]; then
  if npx tsc -p apps/web --noEmit; then
    if git push -q origin main; then
      cd "$LIVE_DIR" && git pull -q --ff-only \
        && npm ci -w @stayshay/web -w @stayshay/core --include-workspace-root --no-audit --no-fund --loglevel=error \
        && NODE_OPTIONS=--max-old-space-size=1280 npm run build > /tmp/stayshay-build.log 2>&1 \
        && pm2 restart stayshay --update-env > /dev/null \
        && SHIPPED="Deployed to stayshay.com ✅" || SHIPPED="⚠️ Deploy failed: $(tail -5 /tmp/stayshay-build.log)"
      node "$LIVE_DIR/scripts/indexnow.mjs" > /dev/null 2>&1 || true
    else
      SHIPPED="⚠️ Committed but push failed (deploy key missing?). Nothing deployed."
    fi
  else
    SHIPPED="⚠️ Typecheck failed, nothing pushed."
    git reset -q --hard "$BEFORE"
  fi
fi

printf '🤖 Agent: %s (%s)\n%s\n\n%s\n' "$TASK" "$MODEL" "$SHIPPED" "$SUMMARY" > "$AGENT_STATE/last-$TASK.txt"
bash "$NOTIFY" "$AGENT_STATE/last-$TASK.txt"
