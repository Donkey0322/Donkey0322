#!/usr/bin/env bash
set -euo pipefail

[[ "$GITHUB_SHA" =~ ^[0-9a-f]{40}$ ]] || exit 1
for attempt in {1..40}; do
  live=$(curl -fsS --max-time 8 "https://www.donkeylee.com/deployment.txt?sha=$GITHUB_SHA&try=$attempt") || live=""
  if [[ "$live" == "$GITHUB_SHA" ]]; then
    printf 'Verified %s on [production](https://www.donkeylee.com).\n' "$GITHUB_SHA" >> "$GITHUB_STEP_SUMMARY"
    exit 0
  fi
  echo "Waiting for production ($attempt/40)"
  sleep 10
done
echo "::error::Production does not serve this commit. Check the Vercel build, domain and rollback status."
exit 1
