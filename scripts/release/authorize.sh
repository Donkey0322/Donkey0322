#!/usr/bin/env bash
set -euo pipefail

# A master push alone never authorizes publishing, including a direct push.
current=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/master" --jq .object.sha)
if [[ "$current" != "$GITHUB_SHA" ]]; then
  echo "::error::master moved. This run cannot publish an older commit."
  exit 1
fi
gh api "repos/$GITHUB_REPOSITORY/commits/$GITHUB_SHA/pulls" |
  jq -e --arg sha "$GITHUB_SHA" --arg repo "$GITHUB_REPOSITORY" '
    any(.[]; .merged_at != null and .merge_commit_sha == $sha and
      .base.ref == "master" and .head.repo.full_name == $repo and
      .head.ref == "automation/release")
  ' >/dev/null || {
    echo "::error::Only a merged release PR can publish a GitHub Release."
    exit 1
  }
