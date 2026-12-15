#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/opt/node@24/bin:/usr/local/opt/node@24/bin:$PATH"
if ! command -v node >/dev/null; then
  echo 'Install Node.js 24 LTS from https://nodejs.org/ then run this command again.'
  exit 1
fi
exec node desktop/scripts/run.mjs "$@"
