# ADR 0001: Use an in-memory store

- Status: accepted
- Date: 2026-06-02
- Owners: platform

## Context

`taskflow` is a small API used by a handful of teams. We need projects and
tasks to survive for the duration of a session, but we do not need durability
yet: there is no billing data, no audit requirement and no compliance review
waiting for us. Adding a database now would mean migrations, credentials and a
local setup step before anyone can run the project.

## Decision

Keep all records in two `Map` instances inside `src/store/memory.ts`. Expose a
small, explicit interface (`listProjects`, `createProject`, `listTasks`,
`findTask`, `saveTask`, `deleteTask`) and let the route handlers depend only on
that interface.

The store is process-local. Restarting the server discards every project and
task.

## Consequences

- Starting the API requires no external services, credentials or setup.
- The test suite can reset the store between cases without touching the disk.
- Anyone running two server processes sees two independent datasets.
- Persistence is a deliberate follow-up, not an accident. When it lands, it
  should keep the same store interface so routes do not change.
- Records are lost on restart; this is expected during the current phase.
