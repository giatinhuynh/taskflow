#!/usr/bin/env bash
# Report local repo state at session start. Read-only: changes nothing, never fetches.
#   - changed files (staged, unstaged, untracked)
#   - each local branch and whether it is on a remote
#   - stashes
#   - whether the app is up on port 4310 (GET /health)
#   - whether the tests pass (npm test)
# Anything it cannot check goes in the "Could not check" list at the end.
# Always exits 0 so it never blocks a session.
set -uo pipefail

could_not=()

if ! root=$(git rev-parse --show-toplevel 2>/dev/null); then
  echo "== probe =="
  echo "Could not check:"
  echo "  - git state: not inside a git repository (or git is missing)"
  echo "  - server on 4310: skipped"
  echo "  - tests: skipped"
  exit 0
fi
cd "$root" || exit 0

echo "== probe: $(basename "$root") on $(git branch --show-current 2>/dev/null || echo '?') =="

# 1. Changed files
echo
echo "Changed files:"
if status=$(git status --porcelain=v1 --untracked-files=all 2>/dev/null); then
  if [ -n "$status" ]; then
    printf '%s\n' "$status" | sed 's/^/  /'
  else
    echo "  (none)"
  fi
else
  echo "  (unknown)"
  could_not+=("changed files: git status failed")
fi

# 2. Branches and whether each is on a remote.
# Uses the remote-tracking refs already on disk; it does not fetch, so they may be stale.
echo
echo "Branches:"
remotes=$(git remote 2>/dev/null)
if branches=$(git for-each-ref --format='%(refname:short)' refs/heads 2>/dev/null); then
  if [ -z "$branches" ]; then
    echo "  (none)"
  fi
  while IFS= read -r b; do
    [ -z "$b" ] && continue
    where=""
    if [ -z "$remotes" ]; then
      where="not on a remote (no remotes configured)"
    else
      upstream=$(git rev-parse --abbrev-ref --symbolic-full-name "$b@{upstream}" 2>/dev/null || true)
      if [ -n "$upstream" ] && git show-ref --verify --quiet "refs/remotes/$upstream"; then
        ahead=$(git rev-list --count "$upstream..$b" 2>/dev/null || echo "?")
        where="on remote as $upstream"
        [ "$ahead" != "0" ] && where="$where ($ahead commit(s) not pushed)"
      else
        for r in $remotes; do
          if git show-ref --verify --quiet "refs/remotes/$r/$b"; then
            where="on remote as $r/$b (no upstream set)"
            break
          fi
        done
        [ -z "$where" ] && where="NOT on any remote"
      fi
    fi
    echo "  $b: $where"
  done <<< "$branches"
  [ -n "$remotes" ] && could_not+=("remote freshness: remote-tracking refs were not fetched, so branch status may be stale")
else
  echo "  (unknown)"
  could_not+=("branches: git for-each-ref failed")
fi

# 3. Stashes
echo
echo "Stashes:"
if stashes=$(git stash list 2>/dev/null); then
  if [ -n "$stashes" ]; then
    printf '%s\n' "$stashes" | sed 's/^/  /'
  else
    echo "  (none)"
  fi
else
  echo "  (unknown)"
  could_not+=("stashes: git stash list failed")
fi

# 4. Is the app up on port 4310? Ask its health endpoint.
echo
port=4310
if command -v curl >/dev/null 2>&1; then
  if body=$(curl -s --max-time 2 "http://localhost:$port/health" 2>/dev/null) && [ -n "$body" ]; then
    echo "Server on $port: up ($body)"
  else
    echo "Server on $port: not running"
  fi
else
  echo "Server on $port: unknown"
  could_not+=("server on $port: curl is not installed")
fi

# 5. Do the tests pass? Runs the suite once; prints only the result.
echo
if [ ! -d node_modules ]; then
  echo "Tests: not run"
  could_not+=("tests: node_modules is missing, run npm ci")
elif out=$(NO_COLOR=1 FORCE_COLOR=0 npm test --silent 2>&1); then
  echo "Tests: pass ($(printf '%s\n' "$out" | grep -E '^ +Tests ' | sed 's/^ *Tests *//' | head -1))"
else
  echo "Tests: FAIL"
  printf '%s\n' "$out" | grep -E 'FAIL|✗|×|AssertionError' | head -5 | sed 's/^/  /'
fi

# 6. What could not be checked
echo
echo "Could not check:"
if [ ${#could_not[@]} -eq 0 ]; then
  echo "  (none)"
else
  for item in "${could_not[@]}"; do echo "  - $item"; done
fi

exit 0
