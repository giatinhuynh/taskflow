# Map: CSV bulk import

Labels: wayfinder:map
Source: `briefs/brief-3.md`

## Destination

A build-ready spec for `POST /imports` in which the brief's three open questions are decided: what an apply does with the valid rows when some rows are invalid, what the `idempotencyKey` protects against and what a replay returns, and the exact response body and status code for every case. Once those are settled, an agent can build the endpoint from the brief plus this map without asking anything else.

## Notes

- Domain: the taskflow HTTP API (TypeScript, in-memory store, no framework). Use the terms in `GLOSSARY.md` (Project, Task).
- **Everything else in the brief is settled.** That covers the CSV dialect, row rules, line numbering, request-level 400s, file layout, the store map for keys and the test list. Don't reopen any of it. Anything else the brief leaves open follows existing code and conventions and doesn't become a ticket.
- Conventions to respect when deciding: the error shape `{ "error": { "code", "message" } }` from `src/http/respond.ts`; `created()` returns 201 for a single new task in `POST /tasks`; row validation reuses `validateTaskTitle`, `isTaskPriority` and `isIsoDate` in `src/domain/`. The store (ADR 0001) is process-local and synchronous, and `reset()` clears it.
- Skills for every session: `grilling` + `domain-modeling` (all tickets are grilling).
- Planning only: these tickets decide things. No code is written in this effort.

## Decisions so far

<!-- one line per resolved ticket: [title](issues/NN-slug.md): gist -->

- [What does an apply do with valid rows when some rows are invalid?](issues/01-partial-apply-policy.md): all or nothing. Any row error means the apply creates nothing and returns the row report. "Plan" means the valid rows.
- [What does the idempotencyKey protect against, and what does a replay return?](issues/02-idempotency-key-semantics.md): the key is optional, global and ignored on dry runs. Only a successful apply records it. The same key with an identical `projectId` and `csv` replays the stored response with `replayed: true`; a mismatch is a `409 conflict`. Keys never expire.
- [What are the response body and status code for each import case?](issues/03-response-shapes-and-status-codes.md): one envelope `{ dryRun, replayed, plan, errors, created }` for every case with a row report. Dry runs get `200`, an apply `201`, an apply rejected for row errors `422`, a replay the stored `201`, a key mismatch `409`, and request-level errors `400 bad_request`. One row error per bad cell (`line`, `field`, `message`, with messages from `POST /tasks`). The ticket holds every message.

## Not yet specified

- Nothing. All three open questions from the brief are decided, so the destination is reached and the spec is ready to hand off for building.

## Out of scope

- Building the endpoint, its tests and the `.http` example: this is the hand-off after the destination, not part of the map.
- New ADRs, docs other than `fixtures/sample-requests.http`, new dependencies, outside standards (e.g. the IETF Idempotency-Key header) and other CSV dialects or file sizes: all ruled out by the brief.
