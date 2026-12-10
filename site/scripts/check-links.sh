#!/usr/bin/env bash
set -euo pipefail

base=http://127.0.0.1:8787
work=$(mktemp -d)
./node_modules/.bin/wrangler dev --ip 127.0.0.1 --port 8787 > "$work/wrangler.log" 2>&1 &
server=$!
cleanup() {
  kill "$server" 2>/dev/null || true
  wait "$server" 2>/dev/null || true
  rm -rf "$work"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for attempt in {1..30}; do
  if [ "$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' "$base/")" = 200 ] &&
     [ "$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' "$base/vi/")" = 200 ]; then
    break
  fi
  if ! kill -0 "$server" 2>/dev/null || [ "$attempt" = 30 ]; then
    cat "$work/wrangler.log" >&2
    echo "Wrangler did not serve both link-check seeds" >&2
    exit 1
  fi
  sleep 1
done

status=0
linkinator "$base/" "$base/vi/" --recurse --format JSON \
  --skip '^https?://(?!127\.0\.0\.1:8787/)' > "$work/links.json" || status=$?
node --input-type=module - "$work/links.json" "$base" <<'JS'
import { readFileSync } from 'node:fs';

const [, , report, base] = process.argv;
const { links } = JSON.parse(readFileSync(report, 'utf8'));
const scanned = links.filter(link => link.state !== 'SKIPPED');
console.log(`Scanned ${scanned.length} links`);
for (const link of scanned.filter(link => link.state === 'BROKEN')) {
  console.error(`${link.status} ${link.url} (from ${link.parent})`);
}
for (const path of ['/', '/vi/']) {
  if (!scanned.some(link => link.url === base + path && link.state === 'OK' && link.status === 200)) {
    console.error(`Seed did not return 200: ${base + path}`);
    process.exitCode = 1;
  }
}
JS
exit "$status"
