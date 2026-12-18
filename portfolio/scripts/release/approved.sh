#!/usr/bin/env bash
set -euo pipefail

gh api "repos/$GITHUB_REPOSITORY/commits/$1/pulls" |
  jq -e --arg sha "$1" --arg repo "$GITHUB_REPOSITORY" '
    any(.[]; .merged_at != null and .merge_commit_sha == $sha and
      .base.ref == "develop" and .head.repo.full_name == $repo and
      .head.ref == "automation/version")
  ' >/dev/null || {
    echo "::error::The version PR must first be merged into develop."
    exit 1
  }
