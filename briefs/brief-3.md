# CSV bulk import

We are moving three teams onto taskflow next month, and each of them has a
spreadsheet full of open work. Creating tasks one by one is not realistic.

Please add a bulk import endpoint. The CSV has a header row with the columns
`title`, `priority` and `dueDate`; `priority` and `dueDate` may be empty.
Clients send the file content in the JSON body of `POST /imports`, together with
the project the tasks belong to:

```json
{ "projectId": "prj_123", "csv": "title,priority,dueDate\n...", "dryRun": true, "idempotencyKey": "import-2026-06-15" }
```

What the endpoint needs to do:

- **Parse and validate.** Report every bad row in one response, with the line
  number, instead of stopping at the first problem. A bad row must not stop
  good rows from being reported.
- **Dry run.** With `dryRun: true` parse and validate, return the plan and the
  error report, and write nothing.
- **Apply.** Without `dryRun`, create the tasks from the plan in one go and
  return what was created.
- **Idempotency.** The `idempotencyKey` makes retries safe: sending the same
  key twice must not create duplicate tasks. The second response should say
  the request was replayed.
- **Error report.** The response should make it obvious which rows failed and
  why, and should keep the usual JSON error shape for request-level errors.
- **Tests.** Cover a clean file, a file with invalid rows, the dry run, the
  replay case, and each request-level error below.

Already settled, so you don't need to ask anyone or look anything up:

- **The files.** They are exports from one spreadsheet tool: UTF-8, comma-separated, one header row
  with exactly those three column names, and a value is wrapped in double quotes only when it
  contains a comma (`""` inside quotes is a literal quote). No cell contains a line break. The biggest
  file has about 400 rows. Dates are `YYYY-MM-DD` and priorities are `low`, `normal` or `high`; an
  empty priority means `normal`.
- **Rows.** A row follows the same rules as `POST /tasks` (reuse the task validation in
  `src/domain/task.ts`): a title is required, priority and due date are optional. Blank lines are
  skipped. Line numbers count the header as line 1. Duplicate titles are fine.
- **Request-level errors.** A body that isn't valid JSON, an unknown project, a header that isn't
  exactly `title,priority,dueDate` (in any order), or a file with no data rows is a `400` in the
  usual error shape. No row report in that case.
- **The callers.** Only our own web client calls this endpoint. It doesn't need to follow any outside
  standard.
- **Where the code goes.** CSV reading and row validation in a new `src/domain/import.ts`; the
  endpoint in a new `src/routes/imports.ts`; tests in a new `tests/imports.test.ts` that call the HTTP
  API. Idempotency keys live in the in-memory store as one more map, cleared by `reset()` like the
  others (ADR 0001); no new ADR. Add an example request to `fixtures/sample-requests.http`; no other
  docs change.

Still open, and the only things we need decided before anyone builds:

1. When an apply has some invalid rows, what happens to the valid ones?
2. What exactly does the `idempotencyKey` protect against, and what does a replay return?
3. What do the response bodies and status codes look like for each case?

Anything else not covered here follows the existing code and conventions; don't open new questions
for it.

Keep it inside the existing API style: no new dependencies, validation in
`src/domain/`, HTTP concerns in `src/routes/`, and make sure `npm test`,
`npm run typecheck` and `npm run check:rules` all pass.
