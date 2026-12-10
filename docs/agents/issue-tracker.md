# Issue tracker: GitHub Issues

Specs and tickets for this repo live as GitHub issues in this repo. Use the `gh` CLI for
everything; check it works with `gh auth status` first.

## Labels

- `spec`: the issue holds a spec (one per feature).
- `ready-for-agent`: a ticket that is ready to build.
- Create a missing label once with `gh label create <name>`.

## When a skill says "publish to the issue tracker"

- A spec: `gh issue create --title "Spec: <feature>" --label spec --body-file <file>`.
- Tickets: one issue per ticket, blockers first, each with `--label ready-for-agent`. The body
  starts with `Part of #<spec>` and lists its acceptance criteria as `- [ ]` checkboxes.
- Link each ticket to the spec as a sub-issue, and to the tickets that block it with GitHub's
  "blocked by" link, so the issue page shows what blocks what.
- Write bodies to a temporary file outside the repo and pass `--body-file`.

## When a skill says "fetch the relevant ticket"

`gh issue view <number> --json title,body,labels,comments`. The user will normally give the number.

## When a ticket's work is done

The pull request closes it: its body ends with `Closes #<ticket>`, and `Part of` or `Closes` for the
spec and the request (the `/pr` skill works these out).
Never close a ticket by hand and never merge a pull request: a person reviews and merges.

## Wayfinding operations

Used by `/wayfinder`. A map and its tickets are local files, not GitHub issues: they hold open
questions, not work to build.

- **Map**: `.scratch/<effort>/map.md`, with the sections Destination, Notes, Decisions so far,
  Open tickets, Not yet specified and Out of scope.
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question
  in the body, a `Type:` line (`research`, `prototype`, `grilling` or `task`) and a `Status:` line
  (`open`, `claimed` or `resolved`).
- **Open tickets**: the map lists every open ticket under `## Open tickets`, one line each: the
  ticket's title as a link to its file. When none is left, the section says `None.`
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it
  lists is `resolved`.
- **Frontier**: open, unblocked, unclaimed tickets; first by number wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under `## Answer`, set `Status: resolved`, remove its line from
  Open tickets and add a line to Decisions so far: the title as a link, then a one-line gist.
