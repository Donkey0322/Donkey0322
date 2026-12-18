#!/usr/bin/env bash
set -euo pipefail

# Read the protected alias through Vercel without bypassing visitor login.
for attempt in {1..40}; do
  if curl --fail --silent --show-error --max-time 10 \
    -H "Authorization: Bearer $VERCEL_TOKEN" \
    "https://api.vercel.com/v13/deployments/staging.donkeylee.com?teamId=$VERCEL_ORG_ID" |
    jq -e --arg sha "$GITHUB_SHA" --arg project "$VERCEL_PROJECT_ID" '
      .projectId == $project and .readyState == "READY" and .target != "production"
      and .meta.githubCommitRef == "develop" and .meta.githubCommitSha == $sha
    ' >/dev/null; then
    echo "Staging is serving $GITHUB_SHA"
    exit 0
  fi
  echo "Waiting for the develop Preview ($attempt/40)"
  sleep 10
done
echo "::error::Staging did not reach this commit. Check the Vercel Preview and domain binding."
exit 1
