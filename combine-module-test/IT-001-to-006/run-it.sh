#!/usr/bin/env bash
# Run one IT group against its own hermetic server, then delete that run's MongoDB temp folder
# (Playwright kills the server, so mongodb-memory-server never cleans up and each run would leak ~200 MB in %TEMP%).
# Usage (Git Bash, repo root):  combine-module-test/IT-001-to-006/run-it.sh <GROUP> <PORT> [TC0xx]
# Needs Node 24 on PATH (or NODE24_DIR pointing at a portable Node 24) and a prior build: node .sdd/scripts/sdd.mjs run build
set -u
GROUP=${1:?group, e.g. IT-A}
PORT=${2:?port, e.g. 4181}
FILTER=${3:-}
[ -n "${NODE24_DIR:-}" ] && export PATH="$NODE24_DIR:$PATH"
cd "$(dirname "$0")/../.."

RUN_TMP="$PWD/combine-module-test/IT-001-to-006/.tmp/$GROUP-$$"
mkdir -p "$RUN_TMP"
export TMP="$RUN_TMP" TEMP="$RUN_TMP" TMPDIR="$RUN_TMP"
export IT_PORT="$PORT" IT_GROUP="$GROUP"

if [ -n "$FILTER" ]; then
  npx playwright test -c combine-module-test/IT-001-to-006/playwright.it.config.ts -g "$FILTER"
else
  npx playwright test -c combine-module-test/IT-001-to-006/playwright.it.config.ts
fi
status=$?
sleep 2
rm -rf "$RUN_TMP"
exit $status
