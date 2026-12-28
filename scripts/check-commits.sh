#!/usr/bin/env bash
# Checks that commits follow Conventional Commits. Merge commits are ignored.
# Usage: scripts/check-commits.sh <base> <head>
set -euo pipefail

pattern='^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([a-z0-9-]+\))?!?: .+'
subjects=$(git log --no-merges --format=%s "$1..$2")

if invalid=$(grep -vE "$pattern" <<< "$subjects") && [[ -n "$invalid" ]]; then
  echo "These commits don't follow Conventional Commits:"
  echo "$invalid"
  exit 1
fi

echo "All commits follow Conventional Commits"
