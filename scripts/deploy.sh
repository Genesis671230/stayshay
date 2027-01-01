#!/usr/bin/env bash
# Deploy Stayshay to the EC2 box (ssh host "qumak-ec2"): pull main, build the website, restart only the
# "stayshay" pm2 process (port 3210). Other apps on the server (ramza-app, tmmt-backend, qumak) are not touched.
#   ./scripts/deploy.sh            # code only
#   ./scripts/deploy.sh --data     # also sync local test listings + photos (gitignored)
set -euo pipefail
HOST=${STAYSHAY_HOST:-qumak-ec2}
ROOT=$(cd "$(dirname "$0")/.." && pwd)

if [[ "${1:-}" == "--data" ]]; then
  rsync -az "$ROOT/packages/core/src/data/homebook.json" "$HOST:workspace/stayshay/packages/core/src/data/"
  rsync -az --delete "$ROOT/apps/web/public/hb/" "$HOST:workspace/stayshay/apps/web/public/hb/"
fi

# Every ride page must be able to price itself.
node "$ROOT/scripts/check-ride-prices.mjs" || { echo "a ride page has no price, not deploying"; exit 1; }

# Type-check here, not on the 2 GB server (it ran out of memory doing it mid-build).
(cd "$ROOT" && npm run typecheck > /dev/null) || { echo "typecheck failed, not deploying"; exit 1; }

ssh "$HOST" 'set -e
  export PATH=$HOME/.nvm/versions/node/v24.21.0/bin:$PATH
  cd ~/workspace/stayshay
  git pull -q --ff-only
  npm ci -w @stayshay/web -w @stayshay/core --include-workspace-root --no-audit --no-fund --loglevel=error
  # Build into a side folder while the live site keeps serving the old .next, then swap and restart.
  # (Building straight into .next made the site throw 500s/502s for the minutes a build takes.)
  # A failed build leaves the live site untouched. The previous build stays in .next-prev for a quick rollback:
  #   cd apps/web && mv .next .next-bad && mv .next-prev .next && pm2 restart stayshay
  W=apps/web
  rm -rf $W/.next-new $W/.next-prev
  # The resized-photo cache (3 GB, 60,000 folders) is moved at the swap, never copied: two copies filled the disk on
  # Jan 1 2027, so logins, leads and visit logs could not be saved. Thumbnails older than 21 days are remade on demand.
  IMG=$W/.next/cache/images
  [ -d $IMG ] && find $IMG -mindepth 1 -maxdepth 1 -type d -mtime +21 -exec rm -rf {} + || true
  FREE=$(df -Pm / | awk "NR==2{print \$4}")
  [ "$FREE" -ge 2000 ] || { echo "only ${FREE} MB free on the server, not deploying"; exit 1; }
  mkdir -p $W/.next-new/cache
  [ -d $W/.next/cache ] && find $W/.next/cache -mindepth 1 -maxdepth 1 ! -name images -exec cp -r {} $W/.next-new/cache/ \; || true
  # Two steps, so the compiler gives its memory back before the 1,100 pages are prepared (one step was killed for
  # memory twice on Dec 28). The restart frees what the running site has piled up over the day.
  pm2 restart stayshay --update-env > /dev/null
  node scripts/ensure-data.mjs > /dev/null 2>&1 || true
  build() { (cd $W && SKIP_TYPECHECK=1 NEXT_DIST_DIR=.next-new BUILD_PAGES_AT_ONCE=2 NODE_OPTIONS=--max-old-space-size=1280 nice -n 15 npx next build --experimental-build-mode $1); }
  B=0; { build compile && build generate; } > /tmp/stayshay-build.log 2>&1 || B=$?
  git checkout -- $W/next-env.d.ts 2>/dev/null || true   # the build rewrites it for the side folder; keep git pull clean
  # A killed build leaves its page worker running and holding memory: stop only the Stayshay one.
  [ $B -eq 0 ] || pkill -u "$USER" -f "workspace/stayshay/node_modules/next/dist/compiled/[j]est-worker" || true
  [ $B -eq 0 ] || { tail -30 /tmp/stayshay-build.log; rm -rf $W/.next-new; echo "build failed ($B); live site untouched"; exit 1; }
  [ -f $W/.next-new/BUILD_ID ] || { echo "build produced no BUILD_ID, not swapping"; exit 1; }
  { [ -d $W/.next ] && mv $W/.next $W/.next-prev || true; } && mv $W/.next-new $W/.next
  [ -d $W/.next-prev/cache/images ] && [ ! -e $W/.next/cache/images ] && mv $W/.next-prev/cache/images $W/.next/cache/images || true
  pm2 restart stayshay --update-env > /dev/null
  sleep 4
  curl -s -o /dev/null -w "local: %{http_code}\n" http://127.0.0.1:3210/
  git log --oneline -1'
curl -s -o /dev/null -w "https://stayshay.com: %{http_code}\n" https://stayshay.com/
# Tell Bing/IndexNow about NEW pages only (no batch re-sends; never fails the deploy).
node "$ROOT/scripts/indexnow.mjs" || true
