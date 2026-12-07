#!/usr/bin/env bash
# Remove what scripts/mess.sh made, and nothing else. Safe to run twice.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"

pidfile=.scratch/mess-server.pid

if [ -f "$pidfile" ]; then
  node -e 'try { process.kill(Number(process.argv[1])) } catch {}' "$(cat "$pidfile")"
  rm -f "$pidfile"
  echo "tidy.sh: stopped the server on port 4310"
fi

while ref=$(git stash list --format='%gd %gs' | grep -m1 ': probe demo$' | cut -d' ' -f1) && [ -n "$ref" ]; do
  git stash drop --quiet "$ref" || break
  echo "tidy.sh: dropped the \"probe demo\" stash"
done

if git show-ref --quiet refs/heads/wip/probe-demo; then
  if [ "$(git branch --show-current)" = "wip/probe-demo" ]; then
    echo "tidy.sh: you are on wip/probe-demo; switch to another branch and run me again" >&2
  else
    git branch --quiet -D wip/probe-demo && echo "tidy.sh: deleted branch wip/probe-demo"
  fi
fi

if [ -f notes.txt ] && [ "$(head -n 1 notes.txt)" = "made by scripts/mess.sh" ]; then
  rm notes.txt && echo "tidy.sh: removed notes.txt"
fi

echo "tidy.sh: done"
