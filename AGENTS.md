# taskflow

A small task and project app: a JSON API in TypeScript on Node's built-in `http` module, plus a
plain HTML/CSS/JS page in `web/`. Data is in memory; it resets on every restart.

## Commands

```bash
npm ci              # install (no other packages: do not add dependencies)
npm run dev         # http://localhost:4310 with demo data; the page is at /
npm test            # vitest
npm run typecheck   # tsc --noEmit
npm run check       # typecheck + repo rules + tests: must pass before every commit
```

## Map

| Path | What |
|---|---|
| `src/server.ts` | Entry point: route tables, serves `web/`, loads demo data on `npm run dev` |
| `src/routes/` | HTTP handlers: `projects.ts`, `tasks.ts`, `archive.ts` |
| `src/domain/` | Task records and due-date rules (`date.ts`) |
| `src/store/` | In-memory store (`memory.ts`) and demo data (`seed.ts`) |
| `src/http/` | Router, JSON responses, static files for `web/` |
| `web/` | The browser page: project picker and task list |
| `tests/` | vitest, one file per area; tests start the server on a random port |
| `docs/adr/` | Decisions; read the one for the area you change |
| `docs/agents/` | How skills use the issue tracker (GitHub) and the domain docs |
| `scripts/` | `check-rules.mjs` (repo rules) and `probe.sh` (repo state, runs at session start) |

## Traps

- Due dates are local calendar days (`YYYY-MM-DD`, ADR 0002): a task due today is not overdue.
  Use `isOverdue` and `localDay` in `src/domain/date.ts`; never compare against UTC midnight.
- Tests never load the demo data; each test file starts from an empty store.
- `npm run check:rules` fails on `console.log` (outside the listen line), `as` casts outside
  `src/shared`, a comment ratio over 15%, and a `TODO` without an owner, e.g. `TODO(name)`.

## Hard limits

- Never merge a pull request, force-push, or push to `main`; work on a branch.
- Never read `.env` files or add secrets.
