#!/usr/bin/env bash
set -euo pipefail

case "$1" in
  smoke)
    for attempt in 1 2 3; do
      if npm run smoke:legal -- "$PROD_URL" --homepages; then exit 0; fi
      if [ "$attempt" != 3 ]; then sleep 15; fi
    done
    exit 1
    ;;
  rollback)
    if [ -z "$PREVIOUS_VERSION" ]; then
      echo "::error::L7 thất bại và chưa có đích rollback đã xác nhận. Sửa bằng PR mới (ADR-0002)."
      exit 1
    fi
    npx wrangler rollback "$PREVIOUS_VERSION" --message "L7 failed after deploy $GITHUB_SHA"
    ;;
  *) exit 2 ;;
esac
