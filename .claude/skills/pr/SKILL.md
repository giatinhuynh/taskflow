---
name: pr
description: "Use when writing a PR body or opening a pull request: writes the body, pushes the branch and opens the PR on GitHub."
metadata:
  credits:
    skill: show-me
    author: Dex Horthy
    organisation: Humanlayer
    url: "https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md"
---

Write the PR body with the template below, then open the pull request as described under
**Open the pull request**.

Use this template for writing the PR body:

```markdown
## Summary

<diagram, diff-sketch, or tree>

## Evidence

- **Before:** <screenshot/output/failing test run>
  **After:** <screenshot/output/passing test run>

## Merge Danger

**Door:** <one-way or two-way>

<optional: description>

**Blast Radius:** <one-word description>

<optional: potential ramifications of merge>
```

## Sections

Skip all preambles and keep prose brief. Use the user's domain language from `GLOSSARY.md`.

### Summary

Pick the smallest view that makes the key point clear.

- Show logic or an algorithm as pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- Show runtime control flow as a call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- Show UI structure as a component tree, including state and module boundaries that matter:

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- Show file responsibility or a broad refactor as a shallow file tree:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- Show component interaction, control flow, or data flow with Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- Use `diff` when the point is what changes and the surrounding shape already exists. Match the diff shape to the topic.

For a component change:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

For a file-layout change:

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

For a call-tree or call-stack change:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

For a state or control-flow change:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- Show the whole block when most of it is new, when omitted context would hide ownership or order, or when the user needs a copyable target shape:

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

#### Guidance

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the user's current question or the options to resolve the current discussion point.

You may use one of these, you may use several, it is unlikely you will use all of them. Use your judgement and don't overwhelm the user.

### Evidence

Concrete evidence that the change works. Show a before and after.

Screenshots are S-tier - when the environment is set up for it and the change is visual.

Execution-based evidence is A-tier. Test results, console output. Show the exact test that now fails and passes, using pseudocode.

### Merge Danger

Describe whether it's a one-way or two-way door. You can walk back through two-way doors, but not one-way doors. A PR that is cheap to roll back is lower risk. Changes that involve destructive actions or hard-to-reverse decisions are one-way doors.

The blast radius is the potential impact or scope of the changes introduced by this PR. Consider all possibilities. Examples are layout shift, breakages for consumers, mobile responsiveness, etc.

## Open the pull request

This repo's tracker is GitHub Issues, so the pull request is the last step of a ticket.

1. Find what the PR closes and what it only links (see **Closing issues** below), and end the body
   with those lines.
2. Check you are on the feature branch, not `main`, and that `npm run check` passes and everything
   is committed. Stop and say so if not.
3. Push the branch: `git push -u origin <branch>`. Never force-push.
4. Save the body to a temporary file outside the repo and open the PR:
   `gh pr create --base main --head <branch> --title "<short title>" --body-file <file>`.
   The title says what a user gets, in plain words.
5. Reply with the PR's URL (`gh pr view --json url`), then two short lists: the issues it will
   close when merged, and the issues it only links. Never merge it: a person reviews and merges.

## Closing issues

The user types plain `/pr`; work out the issues yourself. Ask only if you can't find any ticket.

1. **Tickets.** Find the issues this branch builds: the ticket(s) passed to `/implement`, the
   number in the branch name, and the numbers in the commit messages
   (`git log main..HEAD --format=%B`). Add `Closes #<n>` for every ticket the branch completes.
2. **Spec.** Follow each ticket up to its spec: its parent issue
   (`gh api repos/{owner}/{repo}/issues/<n> --jq .parent_issue_url`) or the `Part of #<spec>` line
   in its body. List the spec's tickets (`gh api repos/{owner}/{repo}/issues/<spec>/sub_issues`).
   If every one of them is closed already or closed by this PR, add `Closes #<spec>`; otherwise
   add `Part of #<spec>`.
3. **Request.** Follow the spec up to the original request, if there is one: its parent issue or the
   issue its body names (for example `Spec for #<n>`). Add `Closes #<request>` only if this PR
   completes the spec's last open ticket and the request has no other open spec or ticket;
   otherwise add `Part of #<request>`.
4. Put one issue on each line at the end of the body: the `Closes` lines first, then the
   `Part of` lines.

Nothing closes when the PR is opened: GitHub closes the `Closes` issues when a person merges it.
Never close an issue yourself (`gh issue close`), and never edit one to mark it done.
