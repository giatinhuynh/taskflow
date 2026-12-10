# Hands-on: from a problem to a pull request

Follow the steps in order. Each one matches a slide.
**The 90-second rule:** if nothing has moved for 90 seconds, put your hand up.

## Setup (5 min)

### Setup 1 · Connect GitHub to Claude Code
1. Check you have the GitHub command line: `gh --version`.
   Not installed? Mac: `brew install gh` · Windows: `winget install --id GitHub.cli`. Then open a new terminal.
2. Type `gh auth login` and pick: **GitHub.com** → **HTTPS** → **Yes** → **Login with a web browser**.
3. Paste the one-time code in the browser and click **Authorize**.
4. Check it: `gh auth status`.

Done when it says "Logged in to github.com account *your-name*".

### Setup 2 · Clone your own copy of TaskFlow
```
gh repo create my-taskflow --private --template giatinhuynh/taskflow --clone
cd my-taskflow
npm ci
```
It ends with a line about "vulnerabilities". Ignore it; that's normal for a demo project.
```
npm run dev
```
Open **localhost:4310** in your browser. Then, in a second terminal in the same folder, type `claude`.
The first time, Claude Code asks whether you trust this folder. It's your own copy, so choose Yes.

Done when the task list shows in your browser and Claude is open in your repo.

## The problem
Copy everything in this box. You'll paste it in the next step.

```
A dashboard that shows the progress of every project in one place.

Today I open each project in TaskFlow, one by one, to see its tasks. I want one page that shows, for every project: how many tasks are done, in progress and late. Then on Monday morning I know which project to ask about.

I'm a manager, not a developer. Ask me only product questions, in plain words. Decide the technical details yourself and tell me what you chose.
```

## Plan

### Plan 1 · Requirements: you decide (10 min)
1. Type `/grill-me`, a space, then paste the problem.
2. Answer every question. Keep or change each recommended answer.
   End every reply with "Don't write any code yet." After a round, Claude sometimes says "say so and I'll start building", and a plain "Yes to all" starts the build in the middle of the grill.
   Stuck? Ask: "What would a user see with each option?"
   Keep it small: one page, no filters.
3. When it asks if you share an understanding, reply exactly:
   `Yes, we share an understanding. Don't write any code yet.`

Done when every question is answered by you, and no code was written.

### Plan 2 · Spec: your decisions, written up (4 min)
1. In the same session, type `/to-spec`.
   It stops once to ask "Is that testing approach OK?" Say yes.
2. Open your repo on GitHub → **Issues** tab → the new spec issue.
3. Check it says only what you decided. Anything you didn't agree to? Tell Claude, and it fixes the issue.

Done when the spec is on GitHub and says only what you decided.

### Plan 3 · Tickets: small slices you approve (4 min)
1. Type `/to-tickets`.
2. Check the list: does each ticket make sense on its own? Is the first one small? Approve it.
3. See the tickets on GitHub: **Issues** tab, one per ticket, linked to the spec.
4. Write down the first ticket's number.

Done when the tickets are on GitHub and you know the first one's number.

## Build: the first ticket, test first (12 min)
1. Type `/implement #<number>`, for example `/implement #3`.
2. Say yes when it asks to commit. It may ask twice: once for the ticket, once for the fixes from its own review.
3. Watch it work: a failing test first, then the code, then every check. It can't stop while a check fails.
4. When it says it's done, refresh **localhost:4310**.
   Page doesn't load? Claude may have restarted the server while it tested. Run `npm run dev` again in the first terminal.

Done when Claude says it's done and the first part of the dashboard shows on the page.

## Review & ship: a pull request a person approves (4 min)
1. Type `/pr`. Claude pushes the branch and opens the pull request.
2. Open your repo on GitHub → **Pull requests** tab. Read the summary, the evidence and the risks.
   At the bottom it says Closes #<your ticket>, and Part of #<the spec>. Nothing closes until a person merges. Don't merge it today.
3. Would you approve it? **Don't merge**: that's your team's call, after review.
4. Optional: type `/usage` to see what your whole session cost.

Done when your pull request is open on GitHub and closes its ticket.

## Stuck?
- Claude started writing code during the grill: press **Esc**, then run `git restore . && git clean -fd`.
- If Claude asks to commit during the grill, choose No. If a commit went in anyway, ask a facilitator.
- A command asks for permission: read it, and say yes to anything in these steps.
- Still stuck: put your hand up, or watch the facilitator's run.
