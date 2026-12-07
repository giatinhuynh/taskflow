# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project overview

`taskflow` is a small TypeScript API backed by an in-memory store. It exposes
projects and tasks over plain HTTP and is meant to stay small: no ORM, no
framework, no build step. Files under `src/` are grouped by responsibility:

- `src/server.ts` — composition root and listener
- `src/http/` — router and response helpers
- `src/routes/` — one module per resource group
- `src/domain/` — task records and calendar-day helpers
- `src/store/` — process-local storage
- `src/shared/` — small utilities shared by the layers above

## Commands

Run these from the repository root:

- `npm install` — install dev dependencies
- `npm run dev` — start the API with file watching on port 4310
- `npm start` — start the API once
- `npm test` — run the vitest suite
- `npm run typecheck` — run the TypeScript compiler with `--noEmit`
- `npm run lint` — run ESLint over `src/` and `tests/`
- `npm run check:rules` — run the repository guardrails

Before opening a pull request, run `npm run lint`, `npm run typecheck` and
`npm run tests`.

## Conventions

- TypeScript strict mode is on. Fix types instead of silencing them.
- No runtime dependencies. Add a dev dependency only after discussing it.
- JSON in, JSON out. Errors use `{ "error": { "code": ..., "message": ... } }`.
- Keep route handlers thin: validate, call the store, return a response.
- One concept per module; prefer named exports over default exports.
- Use `node:`-prefixed imports for built-ins.

## Testing policy

Tests live in `tests/` and use vitest. They start the real HTTP app on a random
port, so they cover the route table end to end.

Never edit tests to make a change pass. If a test fails, the implementation is
usually wrong; if the requirement changed, update the test in a separate commit
with a clear explanation.

## Git

- Keep commits small and focused on one concern.
- Write commit subjects in the imperative mood: `add saved filters endpoint`.
- Do not commit `node_modules/` or local database files.
- Rebase on `main` before opening a pull request.

## Review checklist

- [ ] Does the change match the request and nothing more?
- [ ] Are new code paths covered by tests?
- [ ] Do `npm run lint`, `npm run typecheck` and `npm run tests` pass?
- [ ] Are errors returned with the right status code and error code?
- [ ] Did any public type change without an ADR?

## Things that tend to break

- Due dates are strings, not `Date` objects; keep the format consistent.
- The store is not thread-safe; avoid long synchronous loops.
- The router matches the first route that fits, so order matters.

## Working with the API

Every request and response is JSON. The route table is composed in
`src/server.ts`; when you add a route, add it to the matching module in
`src/routes/` and export the route from there.

Useful conventions when adding an endpoint:

1. Validate the payload before touching the store.
2. Return a `ResponseSpec` from `src/http/respond.ts` instead of writing to
   the socket directly.
3. Cover the happy path and at least one failure path in `tests/`.
4. Document the endpoint in `fixtures/sample-requests.http`.

## Data model

A project has an `id`, a unique `name` and a `createdAt` timestamp. A task has
an `id`, a `projectId`, a `title`, a `status`, a `priority`, an optional
`dueDate`, and the `createdAt`, `updatedAt` and `archivedAt` timestamps.

Records are plain objects. Do not add methods to them; keep behaviour in
`src/domain/` and storage in `src/store/`.

## Definition of done

A change is done when:

- the behaviour is covered by tests that fail without the change;
- `npm run lint`, `npm run typecheck` and `npm run tests` are green;
- the README or an ADR describes anything a user has to know;
- the diff contains no drive-by refactors.

## Local workflow

1. Read the relevant route and its tests before editing.
2. Make the smallest change that satisfies the request.
3. Run the focused test file while iterating, then the full suite.
4. Review your own diff before committing.

## Asking for help

If a requirement is unclear, leave a `TODO(owner):` with the open question and
the person who can answer it. Do not guess silently.
