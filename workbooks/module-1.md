# Module 1 · Claude Foundations

Everything you need for Module 1 is on this page: setup, then three labs. Work top to bottom.
You work on a `module-1` branch and commit after each lab, so your work stays and `main` stays as
it was for Modules 2 and 3.

| Lab | Time |
|---|---|
| [1.1 Prompt makeover: search](#lab-11--prompt-makeover-search) | 8 min |
| [1.2 Your first skill: spec first](#lab-12--your-first-skill-spec-first) | 8 min |
| [1.3 Make AGENTS.md short and accurate](#lab-13--make-agentsmd-short-and-accurate) | 6 min |

Modules 2 and 3 are in [module-2.md](module-2.md) and [module-3.md](module-3.md), in this folder.

## Set up once

Open a terminal (on Windows, use Git Bash or WSL), then run all four lines. The slide shows only
the clone, but the labs need `npm ci`: Lab 1.3 and every "npm run check passes" depend on it.

```bash
git clone https://github.com/giatinhuynh/taskflow.git
cd taskflow
npm ci
npm test               # should end with: Tests  24 passed (24)
```

Then make your branch for today:

```bash
git switch -c module-1
```

Commit before you switch branches. Uncommitted changes come with you.

Then set Claude Code to **Auto mode** for all three modules: start it with
`claude --permission-mode auto`, or pick **Auto** in the mode menu under the prompt box in the VS Code
or Cursor extension. In Auto mode Claude edits files and runs commands without asking each time.
Deny rules still block, and ask rules still stop and wait for your yes. No Auto in your mode list?
Use the default mode and say yes when Claude asks.

## How every lab works

- You work in **pairs**. One person types (the driver). The other reads, checks and says what's next
  (the navigator). Swap halfway.
- Each lab has the same parts: **What and why**, **Steps**, **Done when**, and **Stuck?**
- The agent is set up not to read this folder, so the labs stay a fair test. Read them yourself.
- Keep notes (prompts, counts) in your editor or on paper. The repo gets one commit per lab: your
  spec, your skill, your `AGENTS.md`.

---

## Lab 1.1 · Prompt makeover: search

**8 min · pairs**

### What and why

When you give Claude a lazy prompt, it still writes code that works. But it quietly makes the
important decisions for you. In this lab Claude lists those decisions before it builds anything,
then you write a spec prompt that makes them yourself. Nobody builds in this lab: the spec file is
the only commit.

### Steps

1. **Run the lazy prompt.** Start `claude` and paste:

   ```text
   Don't write any code yet. Add search to the tasks endpoint.
   First, list the 5 most important decisions you'd make that I haven't specified. One short line each.
   ```

2. **Write a spec prompt that decides all 5.** In your editor or on paper, write a new prompt using
   the five parts below. Every decision on Claude's list must be answered by a line of your spec.

3. **Swap.** Your partner reads your spec as if they were Claude: what would Claude still decide for
   you? Write each one down.

4. **Fix those gaps. Save it as `specs/search.md` and commit.** Add a line for each gap, then:

   ```bash
   mkdir -p specs
   # save your spec as specs/search.md
   git add specs/search.md && git commit -m "docs: spec for search"
   ```

**Keep your spec.** Lab 1.2 turns the habit into a skill.

### The five parts of a spec

| Part | What it answers | Example from the sorting demo |
|---|---|---|
| **Goal** | What do you want to achieve, and why? | `GOAL:` Let users see their tasks in a useful order. |
| **Context** | Where should Claude look? Which files? | `WHERE:` `GET /tasks` in `src/routes/tasks.ts` |
| **Constraints** | What must or mustn't happen? What must it not touch? | `RULES:` `sort=dueDate` or `sort=title`, ascending. Tasks with no due date go last. Any other sort value returns 400. No new packages. Don't touch `README.md`. |
| **Examples** | What does good output look like? | `EXAMPLE:` `?sort=dueDate` lists the earliest due task first. |
| **Verification** | Which command or check proves it's finished? | `VERIFICATION:` `npm run check` passes, with a test per rule. |

The example is sorting, the one from the demo. Write your own for search.

### Done when

- [ ] Your partner can't find a decision Claude would still make for you.
- [ ] `git log --oneline -1` shows your spec commit, and `git status` shows no code changes.

### Stuck?

- Claude started writing code anyway? Press `Esc`, undo it with `git restore . && git clean -fd`,
  and run the prompt again in plan mode: `claude --permission-mode plan`. Nobody builds in this lab.
- A rule like "handle edge cases sensibly"? It decides nothing. Say which case, and what happens.

---

## Lab 1.2 · Your first skill: spec first

**8 min · pairs · swap who types at 4:00**

### What and why

In Lab 1.1 you turned a short request into a spec before building. That's a habit worth keeping, and
you shouldn't have to retype it. A **skill** is a short file of steps that Claude loads by itself
when your request matches its description. In this lab you save the habit as a skill and check that
it loads without you naming it.

### Steps

1. **Save your Lab 1.1 habit as a skill.** Make the folder:

   ```bash
   mkdir -p .claude/skills/spec-first
   ```

   Create `.claude/skills/spec-first/SKILL.md` and fill in this template by hand:

   ```markdown
   ---
   name: spec-first
   description: Use when asked to add or change a feature. Turns a short request into a spec and asks before building.
   ---

   1. Read the code the request touches. Look facts up yourself.
   2. Write a spec with five parts: GOAL, WHERE, RULES, EXAMPLE, VERIFICATION.
   3. Under RULES, list every choice the request left open, with your recommendation.
   4. Show me the spec and ask: "Build it?" Do not edit any file until I say go.
   ```

   The **description** line decides when the skill loads. Write it as *"Use when …"*, in the words
   you'd really type. *"Use when asked to add or change a feature…"* loads. *"spec skill"* doesn't:
   it says what the skill is, not when to use it.

2. **Restart Claude.** Quit `claude` and start it again. A new skills folder needs a restart.

3. **Swap who types. Ask for a feature, without naming your skill:**

   ```text
   Add pagination to the search results.
   ```

4. **Check it loaded on its own and wrote a spec.** Claude should say it's using `spec-first`, show
   a spec with the five parts, and ask before building. **Stop there: don't build.** Say no, then
   quit `claude`.

5. **Commit the skill:**

   ```bash
   git add .claude/skills/spec-first && git commit -m "chore: add spec-first skill"
   ```

### Done when

- [ ] Your skill loaded on its own, and Claude showed you a spec and asked before building.
- [ ] The skill is committed on `module-1`, and no code changed.

### Stuck?

- Didn't load? Check the path is exactly `.claude/skills/spec-first/SKILL.md`, that the top has both
  `name:` and `description:` between the two `---` lines, and that you restarted `claude`.
- Still nothing? Type `/spec-first` to check the skill itself works. If it does, the description is
  the problem: rewrite it with the words you just typed, restart, and try again.
- Claude built anyway? Press `Esc`, then `git restore . && git clean -fd` (your committed skill
  stays), and try again.

---

## Lab 1.3 · Make AGENTS.md short and accurate

**6 min · pairs · swap who types at 3:00**

### What and why

`AGENTS.md` is the file Claude reads at the start of every session, and it trusts every line. This
repo's file is too long, and some of it is wrong. You'll have Claude prune it, then check its work
line by line. Shorter is a side effect; the goal is that every line is true and useful.

### Steps

1. **Read `AGENTS.md`.** Mark the lines that look wrong, stale or generic. Check commands against
   `"scripts"` in `package.json`.

2. **Paste the cleanup prompt** into `claude`:

   ```text
   Clean up AGENTS.md. Keep only what you couldn't work out by reading this repo:
   - commands that actually run (check package.json)
   - traps specific to this repo, each with the file where it happens
   - conventions that differ from the usual default
   Cut generic advice, status notes and TODOs, and anything the code already shows
   (folder layout, tech stack).
   Show me the diff before you save.
   ```

3. **Compare Claude's cut with your marks.** For any line you disagree on (kept or cut), open the
   file it names and check who's right. Then let it save.

4. **New session.** Quit `claude`, start it again, and type:

   ```text
   Run the checks for this repo.
   ```

   Watch which commands it runs.

5. **Commit it on `module-1`.** The original stays on `main`:

   ```bash
   git add AGENTS.md && git commit -m "docs: short, accurate AGENTS.md"
   ```

### Done when

- [ ] You agree with every line left in `AGENTS.md`.
- [ ] Claude ran checks that exist.
- [ ] `AGENTS.md` is committed on `module-1`.

### Stuck?

- Not sure about a line? Ask of it: *"Would this be true in any repo?"* If yes, it's generic: cut it.
- Claude ran a command that doesn't exist? Something wrong survived the cleanup. Find the line.

---

## End of Module 1

Commit anything left, then go back to `main` for the next module:

```bash
git status            # nothing to commit? good
git switch main
```

Commit before you switch branches. Uncommitted changes come with you. Your work stays on
`module-1`: `git log --oneline main..module-1` shows your three commits.
