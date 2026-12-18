#!/usr/bin/env bash
set -euo pipefail

branch=automation/release
# Avoid pushing an obsolete candidate if either branch advanced during CI.
for ref in develop master; do
  expected=$GITHUB_SHA
  if [[ "$ref" == master ]]; then expected=$MASTER; fi
  current=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/$ref" --jq .object.sha)
  if [[ "$current" != "$expected" ]]; then
    echo "::error::$ref changed. Re-run the latest develop workflow."
    exit 1
  fi
done

# Only replace the bot's own snapshot, and only if its remote tip hasn't moved.
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' \
  push --force-with-lease origin "$CANDIDATE:refs/heads/$branch"

pr=$(gh pr list --base master --head "$branch" --state open --json number --jq '.[0].number')
args=(--title "Release $TAG" --body-file "$RUNNER_TEMP/release-pr.md")
if [[ -n "$pr" ]]; then
  gh pr edit "$pr" "${args[@]}"
else
  gh pr create --base master --head "$branch" "${args[@]}"
fi
