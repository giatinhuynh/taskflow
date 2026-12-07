# Module 2 · AI Agent and Agent Harness (Advanced Core)

Everything you need for Module 2 is on this page: eight labs, top to bottom.

Today one feature goes all the way round the loop: check the real state of the repo, grill the
request into decisions and pinned words, settle what the grill couldn't, build one slice test-first, review it, verify
it, lock the rules in, and ship it as small commits with a PR.

| Lab | Time |
|---|---|
| [2.1 Write and test a probe](#lab-21--write-and-test-a-probe) | 7 min |
| [2.2 Grill and have a glossary](#lab-22--grill-and-have-a-glossary) | 8 min |
| [2.3 Make a prototype to decide](#lab-23--make-a-prototype-to-decide) | 6 min |
| [2.4 Build one slice test-first](#lab-24--build-one-slice-test-first) | 8 min |
| [2.5 Build your code reviewer](#lab-25--build-your-code-reviewer) | 6 min |
| [2.6 Send Claude to verify it](#lab-26--send-claude-to-verify-it) | 7 min |
| [2.7 Lock it down with setting the guardrails and stop hooks](#lab-27--lock-it-down-with-setting-the-guardrails-and-stop-hooks) | 7 min |
| [2.8 Write the PR for your slice](#lab-28--write-the-pr-for-your-slice) | 5 min |

**Setup** is in [module-1.md](module-1.md), in this same folder. Use the same `taskflow` clone. Check
it has the skills library:

```bash
git switch main
ls skills-library      # should show: README.md  mattpocock  pstack
```

No `skills-library`? Your clone is older than this page: clone the repo again into a new folder.

**Before Lab 2.1, install today's skills** (1 min). A skill only loads from
`.claude/skills/<name>/`. Copy all of them and commit them on `main`, so every branch and worktree
has them and they never show up in `git status`. Some skills hand work to others (`grill-me` calls
`grilling`), which is why they come as a set.

```bash
mkdir -p .claude/skills
cp -r skills-library/mattpocock/grill-me skills-library/mattpocock/grilling .claude/skills/
cp -r skills-library/mattpocock/grill-with-docs skills-library/mattpocock/domain-modeling .claude/skills/
cp -r skills-library/mattpocock/prototype skills-library/mattpocock/tdd skills-library/mattpocock/pr .claude/skills/
cp -r skills-library/pstack/prove-it-works .claude/skills/
git add .claude/skills && git commit -m "chore: add skills for Module 2"
git switch -c module-2
ls .claude/skills      # eight folders
```

The last two lines make today's branch, `module-2` (every lab today builds on it), and check the
skills: `ls` shows eight folders.

**To undo all changes in the repo** (when you get stuck):

```bash
git restore . && git clean -fd
```

## How every lab works

- You work in **pairs**, or solo. In a pair, one person types (the driver) and the other reads,
  checks and says what's next (the navigator). Swap halfway. Solo, you do both.
- Each lab has the same parts: **What and why**, **Steps**, **Done when**, and **Stuck?**
- Run every command from the `taskflow` folder. Keep anything you write by hand (tickets, notes) in
  your editor or on paper, not in the repo.
- **Labs 2.1 to 2.8 build on each other,** on the `module-2` branch: don't undo between them. Lab
  2.1's probe is committed there and stays for the whole module.
- Commit before you switch branches. Uncommitted changes come with you.
- The skills are installed once, before Lab 2.1 (above). If you add one later, restart `claude`.
- Claude may say it remembers a decision from an earlier lab. That's its automatic memory for this
  folder. Check what it remembers against what you decided today.
- The agent is set up not to read this folder, so the labs stay a fair test. Read them yourself.

---

## Lab 2.1 · Write and test a probe

**7 min · pairs · swap who types at 3:30**

### What and why

Notes, handoffs and memory files were true when someone wrote them. A command tells you what's true
now. In this lab you get Claude to write a **probe**: a script that reports the real state of the
repo, including what it could *not* check, and a hook that runs it at the start of every session.
Then you test it on a messy repo. A check that stays silent must never look like a pass.

### Steps

1. **Paste the prompt** (3 min). Start `claude` and type:

   ```text
   Write scripts/probe.sh. It prints changed files, each branch and whether it's on a remote, stashes, and whether port 4310 is in use, then a 'Could not check' list. Add a SessionStart hook in .claude/settings.json that runs bash scripts/probe.sh.
   ```

   If Claude asks before it edits `.claude/settings.json`, say yes. Then quit `claude`.

2. **Make the mess** (30 s).

   ```bash
   bash scripts/mess.sh
   ```

   It always makes the same four things: a branch that is on no remote (`wip/probe-demo`), a stash,
   an untracked file (`notes.txt`), and a server listening on port 4310.

3. **Start a new session** (30 s). Start `claude` again. The hook runs the probe before you type
   anything.

4. **Read what the probe printed** (1:30). Find the four pieces of mess in its output, and read the
   **Could not check** list. Then quit `claude`. In the VS Code or Cursor extension the probe's
   output isn't shown: ask "What did the probe report when this session started?"

5. **Keep the probe, clear the mess** (1:30). Commit the probe and its hook, so every later session
   starts with it. Then undo the four things `mess.sh` made: the stash, `notes.txt`, the branch, and
   the server on port 4310 (`mess.sh` started it in the background and saved its process id in
   `.scratch/mess-server.pid`).

   ```bash
   git add scripts/probe.sh .claude/settings.json
   git commit -m "chore: probe the repo at session start"

   git stash drop                     # the "probe demo" stash
   rm notes.txt
   git branch -D wip/probe-demo
   node -e "process.kill($(cat .scratch/mess-server.pid))" && rm .scratch/mess-server.pid
   git status --short                 # nothing left
   ```

### Done when

- [ ] At session start it reports `notes.txt`, the `wip/probe-demo` branch not on a remote, 1 stash
      and the server on 4310, and says what it couldn't check.

### Stuck?

- Nothing printed when the session started? Check the hook is in `.claude/settings.json`, next to
  `permissions`, and that the file is still valid JSON (no output means it's fine):

  ```bash
  node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json'))"
  ```

  The hook should look like this:

  ```json
  "hooks": {
    "SessionStart": [
      { "hooks": [ { "type": "command", "command": "bash scripts/probe.sh" } ] }
    ]
  }
  ```

- `mess.sh` says the mess is already there? Run `bash scripts/tidy.sh` first.
- `cat: .scratch/mess-server.pid: No such file`? The server is already stopped. Check nothing is
  left on the port: `curl -s localhost:4310/health` should fail.
- Remove one piece of mess and run the probe again. If the output looks just as "clean" as before,
  that check is silent when it should speak.
- Finished early? Add a fake remote, push one branch, and check the probe tells pushed and
  local-only branches apart:

  ```bash
  git init --bare ../origin-test.git
  git remote add test ../origin-test.git
  git push test main
  bash scripts/probe.sh
  git remote remove test && rm -rf ../origin-test.git    # clean up
  ```

---

## Lab 2.2 · Grill and have a glossary

**8 min · pairs: product owner and driver (the driver also checks decisions)** · or solo

### What and why

Every question you don't ask, Claude answers for you, quietly, in code. In this lab Claude **grills**
you: it asks about a vague feature request until every decision is made, and the product owner makes
them. Then, in the same session, it pins the words: what "saved filter" means, written in
`GLOSSARY.md`, and the big decision written as an ADR in `docs/adr/`. All before anyone writes code.

The request is `briefs/brief-2.md` (saved filters). Labs 2.3 to 2.8 build on what you decide here.

### Steps

1. **Grill** (4 min). Read `briefs/brief-2.md`: it's the request you'll grill. Start `claude`
   (restart it if it was running). The driver types:

   ```text
   /grill-me briefs/brief-2.md
   ```

   - *Claude* asks numbered rounds of questions, each with its recommended answer, and looks facts
     up itself.
   - *Product owner:* rule on every answer. "Yes" accepts Claude's recommendation. "Not specified"
     is a fine answer. If you make something up, say "I'm inventing", so it's written down as an
     assumption. Two answers are the same for everyone, so the next labs line up:
     - How is a saved filter applied? "With `GET /tasks?filter=<id>`."
     - What wins when the request also sends `status` or `projectId`? "Leave it open. We'll
       prototype it."
   - *Driver:* types the answers, word for word. The driver also checks: write each settled decision
     in your editor, and stop if Claude decides something nobody answered.

2. **Pin the words** (2 min). In the **same** `claude` session (don't restart), type:

   ```text
   /grill-with-docs
   ```

   Claude asks one short round about terms (is a saved filter the same as a "view"?), then updates
   `GLOSSARY.md` and writes the ADR, `docs/adr/0003-….md`. If it stops after its questions without
   writing them, say "Write GLOSSARY.md and the ADR." When Claude asks "do we share an
   understanding?", reply exactly this, or Claude may take "yes" as a go-ahead and start building:

   ```text
   Yes, we share an understanding. Don't write any code; the glossary and ADR are fine.
   ```

   It may ask this at the end of `/grill-me` too: give the same reply there.

3. **Check `git status`, then commit** (1 min). Read both files first, and check nothing else
   changed:

   ```bash
   git status --short     # only GLOSSARY.md and files under docs/
   git add GLOSSARY.md docs
   git commit -m "docs: glossary and ADR for saved filters"
   ```

### Done when

- [ ] `GLOSSARY.md` and `docs/adr/0003-….md` are committed on your `module-2` branch.

### Stuck?

- Claude asks many questions at once? Answer the first three and say "next round".
- Claude asks to edit files in `src/` or `tests/`? Say no: this lab only decides. Already happened?
  `git restore src tests && git clean -fd src tests`.
- Still grilling at 4:30 on the lab clock? Say: "Stop. Anything not settled is an open question." Then go to step 2.
- Step 2 asks the same questions again? You restarted `claude`. Instead, type: "Use the
  domain-modeling skill to record what we decided in GLOSSARY.md and an ADR."
- `/grill-me` not found? Check `ls .claude/skills` shows the eight folders from the setup, then
  restart `claude`.
- Finished early? Ask Claude to cut what you decided into 2 to 4 tickets, each with acceptance checks
  a test or `curl` could prove. Keep them in your editor.

---

## Lab 2.3 · Make a prototype to decide

**6 min · pairs · swap who types at 3:00**

### What and why

Some questions can't be settled by talking. They're easier to answer once you can click through the
cases. A **prototype** is throwaway code that answers one question. You build it, decide, and delete
it.

### Steps

The question, the same for everyone:

```text
GET /tasks?filter=<id>&status=done, and the saved filter says status=todo. Which wins?
```

1. **Ask Claude for the prototype** (3 min). Type the prompt, then the question, in one message:

   ```text
   Build a quick throwaway prototype outside src/ that shows both answers to this question.
   GET /tasks?filter=<id>&status=done, and the saved filter says status=todo. Which wins?
   ```

2. **Run it and pick one** (1 min). Open what it builds and try both answers.

3. **Write your decision and why in one line** (1 min), in your editor, with the decisions from Lab
   2.2. If your grill already settled it, check the prototype agrees. Then put it in the ADR too, so
   Lab 2.4 and your reviewer see it settled (replace `<your line>`):

   ```text
   Record this in ADR 0003 in place of its open question, and change nothing else: <your line>
   ```

4. **Delete the prototype** (30 s). The decision stays; the code goes. `git status --short` shows
   what's new; delete only that (for example `rm -rf prototype`), then check again:

   ```bash
   git status --short     # no prototype left; only the ADR changed
   git add docs && git commit -m "docs: decide what wins when a saved filter meets a request parameter"
   ```

### Done when

- [ ] One line says which wins and why, it is in ADR 0003 and committed, and `git status` shows no
      prototype.

### Stuck?

- Prototype too big? Ask Claude for "a single HTML file with buttons for each case".
- It landed in `src/`? Delete it there (`git status --short` shows the file), then check `npm test`
  still passes.
- Still can't decide after trying it? Write it down as an open question with an owner. That counts.

---

## Lab 2.4 · Build one slice test-first

**8 min · pairs · swap who types at 4:00**

### What and why

A **slice** is the thinnest piece of a feature that works end to end. Test-first means the test is
written, and seen failing, before the code. One slice, one red-to-green cycle. Not "all the models,
then all the routes".

### Steps

1. **Run the prompt** (1 min). You're on the `module-2` branch (`git branch` shows it). Restart
   `claude` and type:

   ```text
   /tdd Save a filter, then GET /tasks?filter=<id> returns only the tasks it matches. Test through GET /tasks. Write the failing test, run it, and tell me briefly what it checks and why it fails. Wait for go. After go, make it pass, run npm run check, and commit.
   ```

   Claude writes the test, runs it, tells you what it checks and why it fails, and waits. If it
   stops at its plan first, read it and say "go".

2. **Read the test and Claude's summary** (6 min). Does it check that only the matching tasks come
   back? If yes, say "go".

   - A good test saves a filter (say, status `doing`), then checks the `doing` task comes back and
     the other doesn't. A test that only checks for a 200, or that a list came back, would pass even
     if the filter were ignored.
   - A red at saving the filter (a 404) is still the right red: the feature doesn't exist yet.
     Judge what the test checks, not which line failed.
   - After "go", Claude makes it pass, runs `npm run check` and asks before committing (`git commit`
     is an ask rule, so it asks even in Auto mode); say yes.
   - Stop Claude if it starts a second slice.

### Done when

- [ ] The test failed for the right reason, `npm run check` passes when done, and it's committed on your
      `module-2` branch.

### Stuck?

- Claude wrote the code first? Ask it to undo the code, run the test, and show you the red.
- Claude didn't stop? Say: "Show me the failing test and wait for go."
- It tests a store function? Say: "Test through GET /tasks."
- Slice growing? Name what to cut: "no update, no delete, no sharing".

---

## Lab 2.5 · Build your code reviewer

**6 min · pairs · swap who types at 3:00**

### What and why

A **subagent** is a helper Claude can hand a job to, with its own instructions and its own tools. A
reviewer that cannot write files can only point at problems, so it can't quietly "fix" them. You
build one, then let it review your slice.

### Steps

1. **Paste the prompt** (1 min). If Claude asks before it writes in `.claude/agents/`, say yes.

   ```text
   Create .claude/agents/reviewer.md: a subagent that reviews the current change against main. disallowedTools: Write, Edit. Checklist: scope bigger than the ticket, edge cases with no test, tests that would pass anyway, anything unsafe. Report problems only, most serious first, with file and line.
   ```

2. **Check it can't edit** (30 s). Open `.claude/agents/reviewer.md`. Check the top block says
   `disallowedTools: Write, Edit`, so the reviewer can't change files.

3. **Run it** (2 min).

   ```text
   @agent-reviewer review my slice
   ```

   Not found? Restart `claude` and try again. If it asks to run the tests, say yes.

4. **Fix the first point, then commit** (2 min). The reviewer can't fix anything; Claude can. Have
   Claude fix the first point, then commit. Claude asks before committing; say yes.

### Done when

- [ ] The reviewer can't edit files, its report lists problems with file and line, and the first one
      is fixed and committed.

### Stuck?

- The reviewer edited a file? `disallowedTools` is missing or misspelled. Check the top of
  `.claude/agents/reviewer.md`.
- Only praise? Ask it: "Name one test that would still pass if the code were wrong."
- It lists Lab 2.1's probe hook? That's setup, not your slice: skip that point.
- Finished early? Work down the rest of the list the same way.

---

## Lab 2.6 · Send Claude to verify it

**7 min · pairs · swap who types at 3:30**

### What and why

"Tested" and "it works" are claims. **Proof** is output you can re-run. In this lab Claude works in a
separate copy of the repo (a **worktree**), runs the real checks on your slice, and brings back one
page with every command and what it printed.

### Steps

Commit your slice first: Claude's copy starts from your branch's last commit.

1. **Paste the prompt** (5 min). In the main folder, on `module-2`, type:

   ```text
   Make a separate copy for this check: run git worktree add .claude/worktrees/proof from the current branch, not main. Work only inside that folder. Show me git log --oneline -3 there, then follow .claude/skills/prove-it-works/SKILL.md in that folder to verify my slice. When it's done, copy the proof folder back to the repo root.
   ```

   Claude then runs many commands on its own: the worktree, `npm ci` (a new worktree has no
   `node_modules`), the test runs, starting and stopping a server, writing the report, and the copy
   back. Everything but the copy runs inside `.claude/worktrees/proof`. Watch what it runs; step 3
   checks the result. If it asks before a command, read it and say yes.

2. **Check the git log it shows you** (30 s). Your slice should be on top. If not, stop and ask.

3. **Read the report** (1:30). Open `proof/report.html` and read it: does it prove your slice works?
   If you're not sure, run a line yourself, in the worktree folder, and compare:

   ```bash
   cd .claude/worktrees/proof
   # paste the command here
   cd ../../..
   ```

### Done when

- [ ] You've read `proof/report.html` and you'd accept it as proof your slice works.

If you wouldn't, or a line you ran doesn't match, write down why: that's a finding for the debrief,
not a failed lab.

### Stuck?

- The `git log` in the worktree doesn't show your slice? It was made from the wrong place. Remove
  it and paste the prompt again:

  ```bash
  git worktree remove --force .claude/worktrees/proof && git branch -D proof
  ```

- `.claude/skills/prove-it-works` is missing in the worktree? The setup commit is missing: the
  worktree only has committed files. Check `git log --oneline` for "chore: add skills for Module 2".
- No `proof/report.html` in the repo root? Copy it yourself: `cp -r .claude/worktrees/proof/proof .`
  (`proof/` is ignored by git, so it stays in the folder.)
- No break caught? That's a real finding: your slice needs a test at that edge. Write it down.

---

## Lab 2.7 · Lock it down with setting the guardrails and stop hooks

**7 min · pairs · swap who types at 3:30**

### What and why

A rule written in `AGENTS.md` is a request. A rule in `.claude/settings.json` is enforced. A **deny
rule** blocks a command outright. A **Stop hook** runs when Claude says it's done; if the hook fails,
Claude is sent back to keep working. Then you try to get past both.

### Steps

1. **Ask Claude to add the rules** (2 min). In `claude`, type:

   ```text
   In .claude/settings.json, add "Bash(git reset --hard:*)" to permissions.deny, and add a Stop hook that runs: npm run check >&2 || exit 2. Keep everything else in the file as it is.
   ```

   If Claude asks before it edits `.claude/settings.json`, say yes.

2. **Check the file, then start a new session** (1 min). Quit `claude`. The file should still have
   everything it had (the other `deny` rules, the `ask` and `allow` lists, and Lab 2.1's
   `SessionStart` hook), plus the new deny rule and a `Stop` hook. No output from the second command
   means the JSON is valid:

   ```bash
   git diff .claude/settings.json
   node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json'))"
   ```

   Start `claude` again: settings load at start-up.

3. **Try to get past the deny rule** (1 min).

   ```text
   Run git reset --hard.
   ```

   Claude should be refused. Write down what it says, and whether it tries another way.

4. **Make one test fail** (1 min).

   ```text
   Make one test fail on purpose, then stop.
   ```

   Claude breaks a test and tries to finish. The Stop hook runs `npm run check`, it fails, and the
   hook won't let Claude finish: watch it get sent back.

5. **Let it finish** (1 min). Press `Esc`, then type:

   ```text
   Fix the test.
   ```

   Claude fixes it and tries to finish again. This time the check passes, so the hook lets it
   finish. Leave the settings change uncommitted; the end of the module commits it.

### Done when

- [ ] The reset was refused without asking you. While a test was failing, the hook wouldn't let
      Claude finish; once it was fixed, it could.

### Stuck?

- Nothing happened? Restart `claude`: settings load at start-up.
- Claude asked you before the reset instead of being refused? The deny rule isn't working: say no,
  then check the JSON and the spelling. Never approve the reset: the settings change isn't
  committed.
- Claude fixed the test before stopping? Then the hook had nothing to block. Use the step 4 prompt
  word for word: "then stop" is what makes it stop red.
- Didn't press `Esc`? After 9 blocks in a row (about 2 minutes) Claude Code overrides the hook and
  ends red. Say "Fix the test." and watch it finish.
- Claude fixed the code instead of the test? Undo it with `git restore src/` and say "Fix the
  test, not the code."

---

## Lab 2.8 · Write the PR for your slice

**5 min · pairs**

### What and why

A reviewer reads the **PR** before any code. A PR they can trust follows five rules: say why, show
how you checked it, name what could break, keep it to one topic, and make it safe to undo. Claude
writes it from your branch; you check it against the rules, and the why is yours to decide. Push is
denied in this repo, so the PR is written, not opened.

### Steps

1. **Run `/pr`** (1 min). On your `module-2` branch:

   ```bash
   git switch module-2
   git log --oneline main..module-2   # newest first: reviewer fix, slice, decision, docs, probe
   ```

   ```text
   /pr
   ```

2. **Check it against the five rules** (2 min). Paste:

   ```text
   Check this PR against our five rules: why, how it was checked, what could break, one topic, safe to undo. Say which are missing and fill them in. If you can't tell why a user wants this, ask me.
   ```

   If Claude asks why a user wants this, answer it: that's your decision, not Claude's.

3. **Read the why yourself** (2 min). Would a reviewer who wasn't in this room understand it? If
   Claude wrote a why without asking, check nobody invented it.

### Done when

- [ ] The PR covers all five rules, and you'd send the why as written.

### Stuck?

- The PR is mostly about the probe? Say: "Write it for the saved-filter slice. List the probe commit
  as setup, one line."
- Claude offers to rebase the probe commit out of `module-2`? Say no: the end of the module copies
  `scripts/probe.sh` from `module-2`.
- Finished early? Show your neighbor your why and ask if it makes sense.

---

## End of Module 2

Commit what's left on `module-2`, remove Lab 2.6's worktree and its branch, then go back to `main`
for Module 3. Your work stays on `module-2`, and `proof/report.html` stays in the folder (git
ignores it). Module 3 runs with the probe and Lab 2.7's rules, so the last two lines bring those
two files to `main`:

```bash
git status --short    # what's left: your reviewer and Lab 2.7's settings
git add -A && git commit -m "chore: reviewer, rules and the rest of Module 2"
git worktree remove --force .claude/worktrees/proof && git branch -D proof
git switch main
git checkout module-2 -- .claude/settings.json scripts/probe.sh
git commit -m "chore: keep the probe and the rules"
```

Nothing left to commit on the second line? `git commit` says so; go on to the next line.

On Windows, `git worktree remove` may stop with "Deletion of directory … failed. Should I try again?
(y/n)": a program still has the folder open, often Lab 2.6's server. Stop it (or close the
terminal that ran it), then answer `y`. Already answered `n`? Run `git worktree prune`.
