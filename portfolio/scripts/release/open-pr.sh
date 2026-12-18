#!/usr/bin/env bash
set -euo pipefail

branch=automation/release
current=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/production" --jq .object.sha)
if [[ "$current" != "$PRODUCTION_SHA" ]]; then
  echo "::error::The production branch moved. Run Prepare portfolio release again."
  exit 1
fi

git -c credential.helper= -c 'credential.helper=!gh auth git-credential' \
  push --force-with-lease origin "$CANDIDATE:refs/heads/$branch"

pr=$(gh pr list --base production --head "$branch" --state open --json number --jq '.[0].number')
args=(--title "Release $TAG" --body-file "$RUNNER_TEMP/release-pr.md")
if [[ -n "$pr" ]]; then
  gh pr edit "$pr" "${args[@]}"
else
  gh pr create --base production --head "$branch" "${args[@]}"
fi
url=$(gh pr view "$branch" --json url --jq .url)
printf '[Review %s and merge to deploy](%s)\n' "$TAG" "$url" >> "$GITHUB_STEP_SUMMARY"
