# Module 3 · SDLC Overlay (The Multipliers)

Everything you need for Module 3 is on this page: three labs, chained. Lab 3.1's map feeds Lab 3.2,
and Lab 3.3 looks back on Lab 3.2's build session. Work top to bottom.

Everyone works from the same brief: `briefs/brief-3.md` (CSV bulk import). If you fall behind in Lab 3.1,
Lab 3.2 has a prepared map so you can carry on.

| Lab | Time |
|---|---|
| [3.1 Map and decide](#lab-31--map-and-decide) | 12 min |
| [3.2 Spec, tickets, build](#lab-32--spec-tickets-build) | 12 min |
| [3.3 Retro and encode](#lab-33--retro-and-encode) | 6 min |

Setup is in [module-1.md](module-1.md), in this folder. Run every command from the `taskflow` folder
unless a step says otherwise.

## Before Lab 3.1, install today's skills

Run this once, on `main`, before you start `claude`. Still on `module-2`? Commit anything left,
then `git switch main` first (the first line below). Commit before you switch branches. Uncommitted
changes come with you.

```bash
git switch main
mkdir -p .claude/skills
cp -r skills-library/mattpocock/wayfinder .claude/skills/
cp -r skills-library/mattpocock/grilling skills-library/mattpocock/domain-modeling .claude/skills/
cp -r skills-library/mattpocock/research skills-library/mattpocock/prototype .claude/skills/
cp -r skills-library/mattpocock/to-spec skills-library/mattpocock/to-tickets .claude/skills/
cp -r skills-library/mattpocock/implement skills-library/mattpocock/tdd .claude/skills/
cp -r skills-library/mattpocock/code-review skills-library/mattpocock/implement-spec .claude/skills/
cp -r skills-library/mattpocock/retro skills-library/mattpocock/writing-for-agents .claude/skills/
git add .claude/skills && git commit -m "chore: add skills for Module 3"
```

Then let agents commit without asking. In Module 2, `git commit` was an `ask` rule so you could check
each commit. Today `/implement` commits and then commits its review fixes, and the unattended run in
your 30-day plan commits many times; a run that stops to ask just waits. Open `.claude/settings.json`, move `"Bash(git commit:*)"` from the `ask` list to the `allow`
list, then check and commit it:

```bash
node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json'))"
git add .claude/settings.json && git commit -m "chore: let agents commit on their own"
```

`git push` stays on the deny list, so nothing leaves your machine without you.

Then make today's branch. Labs 3.1 and 3.2 build on it; only Lab 3.3's fix goes on `main`:

```bash
git switch -c module-3
```

Check: `ls .claude/skills` shows the new folders: wayfinder, research, to-spec, to-tickets,
implement, code-review, implement-spec, retro and writing-for-agents (plus any you installed in
Module 2). Already running `claude`? Restart it so it loads them.

You don't need `/setup-matt-pocock-skills`: the repo already tells these skills where tickets live.
`docs/agents/issue-tracker.md` says they are Markdown files under `.scratch/`, which git ignores.

## How every lab works

- Work in **pairs**. Lab 3.1 has two roles: the **owner** answers Claude's questions about the
  feature, and the **driver** types and plays skeptic. In Labs 3.2 and 3.3 the driver types and the
  navigator reads, checks and says what's next.
- Each lab has the same parts: **What and why**, **Steps**, **Done when**, and **Stuck?**
- Don't undo the repo between these labs: each lab builds on the last. `.scratch/` is ignored by git,
  so `git status` stays quiet while your map and tickets grow there.
- You work on `module-3`. Commit before you switch branches. Uncommitted changes come with you.

---

## Lab 3.1 · Map and decide

**12 min · pairs: owner and driver**

### What and why

A feature too big for one session needs a plan you can work through one session at a time.
`/wayfinder` charts the feature as a **map**: one index file (where we're going, what's decided,
what's still unclear, what's out of scope) plus one **ticket** per open question. Then each session
takes one ticket, answers it, updates the map, and stops. The map is done when nothing is left to
decide. No code is written in this lab.

### Steps

1. **Chart the map** (5 min). Start `claude` and run:

   ```text
   /wayfinder briefs/brief-3.md Chart the map and its tickets, then stop. We'll answer each ticket in its own session.
   ```

   Claude may ask where the feature should end up and which questions are still open; the owner
   answers. It may also chart the map straight from the brief without asking. If it offers to skip the map or to answer everything now, say no: "Write the map and its
   tickets, and stop." When it stops, it has written `.scratch/<name>/map.md` and one file per ticket in
   `.scratch/<name>/issues/`. It answers none of them yet.

   The driver's question for every open point: can we state it precisely now? Then it's a ticket.
   If not, it belongs under **Not yet specified**.

2. **Work one ticket** (in the next 7 min). Clear the context (`/clear`, or quit and start `claude`
   again) and run `/wayfinder` with your map's path:

   ```text
   /wayfinder .scratch/<name>/map.md
   ```

   It picks one open ticket whose blockers are all closed, works it with you, writes the answer in
   the ticket, closes it, adds one line to the map's **Decisions so far**, and stops.

3. **Repeat step 2** until no ticket is open and **Not yet specified** is empty. If you feel the pull
   to start building, you've reached the edge of the map: stop there. A ticket may also change files
   outside `.scratch/` (often `GLOSSARY.md`); commit those now, so Lab 3.2's build commit stays clean:

   ```bash
   git status --short     # .scratch/ is ignored; anything listed came from a ticket
   git add -A && git commit -m "docs: what the map decided"
   ```

### Done when

- [ ] `.scratch/<name>/map.md` has a line under **Decisions so far** for every ticket, each linking
      to the ticket that holds the reasoning.
- [ ] Every ticket in `.scratch/<name>/issues/` is resolved: its status line says so.
- [ ] You wrote down the map's path. Lab 3.2 starts from it.
- [ ] `git status --short` is empty: anything a ticket changed outside `.scratch/` is committed.

### Stuck?

- Claude starts writing code or a spec? Say: "Stop. We are only deciding, not building."
- Out of time with tickets still open? Note which ones, then use the prepared map in Lab 3.2.
- `/wayfinder` isn't found? Check the install above, then restart `claude`. Still nothing? Write the
  map by hand from this template and skip to Lab 3.2's prepared map:

  ```markdown
  # <feature>

  ## Destination
  <What is true for the user when this is done. One or two lines.>

  ## Notes
  <Constraints every session needs: the brief, the docs to read, the checks that must pass.>

  ## Decisions so far
  - [<ticket title>](issues/01-<slug>.md): <the decision, one line>

  ## Not yet specified
  - <a question nobody can state precisely yet>

  ## Out of scope
  - <thing we will not do>
  ```

---

## Lab 3.2 · Spec, tickets, build

**12 min · same pairs**

### What and why

The map holds the decisions. Now turn them into work: `/to-spec` writes one spec from the map,
`/to-tickets` cuts it into small build tickets that each work end to end, and `/implement` builds one
ticket test-first, commits it, and reviews it with `/code-review`.

**Didn't finish Lab 3.1?** Copy in the prepared map (the same brief, fully decided) and use
`.scratch/csv-import-map/map.md` as your map's path:

```bash
cp -r fixtures/csv-import/map .scratch/csv-import-map
```

### Steps

1. **A fresh session with only the map** (2 min). Start a new `claude` and give it only your map's
   path: "Here is our map: `.scratch/<name>/map.md`. What are you doing next?" If it asks something
   the map should have answered, note what was missing. That gap is the lesson.

2. **Write the spec** (3 min).

   ```text
   /to-spec .scratch/<name>/map.md
   ```

   It asks no new questions, except to agree where the tests go. It writes
   `.scratch/<name>/spec.md`.

3. **Cut the build tickets** (2 min).

   ```text
   /to-tickets
   ```

   It shows the list first. The owner approves it (or asks for changes). Then it writes one file per
   ticket, each with a **Blocked by** line. It may put them in a new folder next to the map, such as
   `.scratch/<name>-build/issues/`: `find .scratch -name '*.md'` shows where.

4. **Build the smallest ticket** (5 min). Clear the context (`/clear` or a new `claude`), then:

   Pick a ticket whose **Blocked by** says none, the smallest one:

   ```text
   /implement <path to that ticket>
   ```

   It builds the ticket test-first, runs the checks, commits, then runs `/code-review` and commits
   any fixes. Keep this session open: Lab 3.3 runs the retro on it.

5. **Close the ticket** (30 sec). `/implement` stops at the commit and doesn't touch the ticket. Ask:

   ```text
   Tick the acceptance criteria this commit meets and close the ticket in the tracker.
   ```

### Done when

- [ ] `.scratch/<name>/spec.md` exists, and the build tickets each have a **Blocked by** line.
- [ ] `git log --oneline -3` shows the ticket's commit, and `npm run check` passes.
- [ ] That ticket's file says `Status: done`, with its criteria ticked.

### Stuck?

- `/to-spec` starts asking design questions? The map wasn't finished. Answer briefly, or use the
  prepared map.
- `/implement` asks where to test? Take its recommendation.
- Out of time before the build ends? Let it finish, and keep the session open for Lab 3.3.

---

## Lab 3.3 · Retro and encode

**6 min · pairs, then swap and review**

### What and why

If you corrected Claude on the same thing twice, the setup is missing something. `/retro` reads a
session and suggests changes to the agent's environment, most severe first. You pick one and put the
fix where every future session will meet it.

### Steps

1. **Go back to your Lab 3.2 build session** (closed it? `/resume`).

2. **Run the retro** (2 min).

   ```text
   /retro
   ```

3. **Pick one suggestion and check where it goes** (1 min). Ask these in order and stop at the first
   yes:

   1. Did Claude go somewhere it should never go? → a deny or ask rule in `.claude/settings.json`.
   2. Could a test or lint catch it? → an automated check: a rule in `scripts/check-rules.mjs`, a
      hook, or a CI job.
   3. Does it need judgement? → a rule for the reviewer (`.claude/agents/`, from Module 2).
   4. Did Claude miss something it should have read? → a one-line pointer in `CLAUDE.md` to the doc.
   5. Do you keep repeating a step? → a skill.

   No suggestion fits? Use a correction from Module 2 instead.

4. **Make it, commit it, show it working** (3 min). Commit anything left on `module-3`, then make
   the change on `main`, so every later session gets it, and commit it with a message that says what
   went wrong and how the fix will be checked:

   ```bash
   git status                 # nothing to commit on module-3? good
   git switch main
   # make the change
   git add <the file> && git commit -m "<what went wrong, and how it's checked>"
   ```

   Then bring the fix to your build and show it there. Merge `main` into `module-3`, start a fresh
   `claude`, and show it working without mentioning it:

   ```bash
   git switch module-3 && git merge main
   ```

   Swap with another pair and review each other's commit.

### Done when

- [ ] One commit with the fix on `main`, merged into `module-3`, and one line showing it worked in a
      fresh session.
- [ ] The fix lives in one place, and it's the first place the five questions point to.

### Stuck?

- About to add a `CLAUDE.md` line for something a command could check? Go back to question 2.
- The same fix in two places (a rule and a sentence)? Keep the stronger one.
- `git merge main` stops with a conflict? Your fix and the build touched the same lines. Keep both,
  `git add` the file and `git commit`, or ask Claude to resolve it and show you the result.
- `/resume` doesn't list your build session? Run `/retro` in the session you have open, or use a
  correction from Module 2.
