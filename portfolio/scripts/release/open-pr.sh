#!/usr/bin/env bash
set -euo pipefail

case "$BASE" in
  develop) branch=automation/version; title="Release $TAG" ;;
  master) branch=automation/release; title="Deploy $TAG to production"
    bash portfolio/scripts/release/approved.sh "$GITHUB_SHA" ;;
  *) exit 1 ;;
esac

current=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/master" --jq .object.sha)
test "$current" = "$MASTER"
if [[ "$BASE" == develop ]]; then
  current=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/develop" --jq .object.sha)
  test "$current" = "$GITHUB_SHA"
fi

git -c credential.helper= -c 'credential.helper=!gh auth git-credential' \
  push --force-with-lease origin "$CANDIDATE:refs/heads/$branch"

pr=$(gh pr list --base "$BASE" --head "$branch" --state open --json number --jq '.[0].number')
args=(--title "$title" --body-file "$RUNNER_TEMP/release-pr.md")
if [[ -n "$pr" ]]; then
  gh pr edit "$pr" "${args[@]}"
else
  gh pr create --base "$BASE" --head "$branch" "${args[@]}"
fi
