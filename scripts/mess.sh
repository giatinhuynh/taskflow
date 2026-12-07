#!/usr/bin/env bash
# Make the same four pieces of repo state every time, for a probe to find:
#   1. a local branch that is on no remote:   wip/probe-demo
#   2. a stash:                               "probe demo"
#   3. an untracked file:                     notes.txt
#   4. a server listening on port 4310        (pid in .scratch/mess-server.pid)
# Undo all four with: bash scripts/tidy.sh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

ident=(-c user.name=mess -c user.email=mess@localhost.invalid)
pidfile=.scratch/mess-server.pid

if git show-ref --quiet refs/heads/wip/probe-demo || [ -f "$pidfile" ]; then
  echo "mess.sh: the mess is already here. Run: bash scripts/tidy.sh" >&2
  exit 1
fi

# 1. A branch with one commit, made without switching away from your branch.
commit=$(git "${ident[@]}" commit-tree "HEAD^{tree}" -p HEAD -m "wip: local only")
git branch wip/probe-demo "$commit"

# 2. A stash holding one new file.
echo "half-finished idea" > draft.txt
git "${ident[@]}" stash push --quiet --include-untracked -m "probe demo" -- draft.txt

# 3. An untracked file.
echo "made by scripts/mess.sh" > notes.txt

# 4. A server on port 4310, running in the background.
mkdir -p .scratch
PORT=4310 node -e '
  const { spawn } = require("child_process");
  const child = spawn(process.execPath, ["--import", "tsx", "src/server.ts"], {
    detached: true, stdio: "ignore", windowsHide: true, env: process.env,
  });
  child.unref();
  require("fs").writeFileSync(process.argv[1], String(child.pid));
' "$pidfile"

for _ in $(seq 1 50); do
  if node -e 'fetch("http://localhost:4310/health").then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))'; then
    echo "mess.sh: made a local-only branch (wip/probe-demo), a stash (\"probe demo\"),"
    echo "         an untracked file (notes.txt) and a server on port 4310."
    exit 0
  fi
  sleep 0.2
done
echo "mess.sh: the server did not answer on port 4310 (is something else using it?)" >&2
exit 1
