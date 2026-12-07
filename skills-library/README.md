# Skills library

Skills you can copy into this repo. Nothing here loads until you copy it: Claude Code only loads
skills from `.claude/skills/<name>/SKILL.md` (restart `claude` after adding a new folder).

```bash
cp -r skills-library/mattpocock/tdd .claude/skills/
```

| Folder | Skills | Source | License |
|---|---|---|---|
| `mattpocock/` | grill-me, grilling, grill-with-docs, domain-modeling, prototype, tdd, pr | Matt Pocock's skills, v1.3.1 | MIT, see `mattpocock/LICENSE` |
| `mattpocock/` | wayfinder, research, to-spec, to-tickets, implement, code-review, implement-spec, retro, writing-for-agents | Matt Pocock's skills, v1.3.2 | MIT, see `mattpocock/LICENSE` |
| `pstack/` | prove-it-works | pstack by Lauren Tan (cursor/plugins@cdc384e) | MIT, see `pstack/LICENSE` |

Some skills call others, so copy those too:

- `grill-me` calls `grilling`; `grill-with-docs` calls `grilling` and `domain-modeling`.
- `wayfinder` calls `grilling`, `domain-modeling`, `research` and `prototype`.
- `implement` and `implement-spec` call `tdd` and `code-review`; `retro` calls `writing-for-agents`.

`to-spec`, `to-tickets`, `implement-spec` and `code-review` read and write tickets through the issue
tracker described in `docs/agents/issue-tracker.md` (local Markdown files under `.scratch/`).

Changes from the originals: the Codex `agents/` metadata folders are left out, and
`prove-it-works` is a new skill built on pstack's `principle-prove-it-works`, adding the
`proof/report.html` page.
