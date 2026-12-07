# What are the response body and status code for each import case?

Type: grilling
Status: resolved
Blocked by: 01, 02
Map: [CSV bulk import](../map.md)

Blocked by [What does an apply do with valid rows when some rows are invalid?](01-partial-apply-policy.md) and [What does the idempotencyKey protect against, and what does a replay return?](02-idempotency-key-semantics.md). Both decide which cases exist.

## Question

Write out the exact status code and JSON body for every case, so that the response alone shows which rows failed and why:

- Dry run, all rows valid.
- Dry run with invalid rows.
- Apply, all rows valid.
- Apply with invalid rows, under the policy from ticket 01.
- Replay of an earlier request, plus any conflict case from ticket 02.
- Request-level errors. The brief settles these as `400` in the usual `{ "error": { "code", "message" } }` shape with no row report. Decide only the `code` value (keep `bad_request`, or use more specific codes) and the message wording.

Sub-decisions:

- **The plan entry.** What a dry run returns for each valid row: line number plus normalized `title`, `priority` (empty becomes `normal`) and `dueDate`?
- **The row error.** Its shape: `line`, `field`, `message`? Does a row with two bad cells produce one entry or two? Are the messages reused from the existing task validation (e.g. `title is required`)?
- **The envelope.** Which top-level keys (`dryRun`, `replayed`, `created`, `plan`, `errors`, counts?) and whether every case uses the same envelope.
- **Status codes.** 200 or 201 for an apply that created tasks; the code for a dry run with errors; the code for an apply rejected or partially applied because of bad rows (200, 207, 400 or 422); the code for a replay.

## Answer

Decided in a grilling session (2026-12-10). Every case that has a row report uses one envelope. Request-level errors keep the usual error shape.

**Row error** (one per problem, not one per row):

```json
{ "line": 4, "field": "priority", "message": "priority must be one of low, normal, high" }
```

- `field` is the column name. A row with two bad cells gives two entries with the same `line`.
- The messages are copied exactly from `POST /tasks`: `title is required`, `title must be at most 120 characters` (the limit from `validateTaskTitle`), `priority must be one of low, normal, high`, `dueDate must be a YYYY-MM-DD date`.
- A row whose cell count doesn't match the header gives one entry with `field: null` and `row must have 3 cells, found <n>`. Its cells aren't checked and it never enters the plan. This is the only case where `field` is `null`.
- Entries are sorted by `line`, then by the fixed column order `title`, `priority`, `dueDate`. The header order doesn't change that.

**Plan entry** (one per valid row):

```json
{ "line": 2, "title": "Write spec", "priority": "normal", "dueDate": null }
```

The title is trimmed (as `buildTask` does), an empty priority becomes `normal`, and an empty due date becomes `null`. These are the values the created task will have.

**Envelope** (all five keys, every time):

```json
{ "dryRun": false, "replayed": false, "plan": [], "errors": [], "created": [] }
```

- `replayed` is `false` everywhere except on a replay.
- `plan` holds the plan entries for the valid rows. It is filled even when there are row errors, as on a dry run.
- `created` holds the full task records, in the same order as `plan`. It is `[]` unless an apply succeeded.
- There are no count fields. The client can take the array lengths.

**Cases:**

| Case | Status | Body |
| --- | --- | --- |
| Dry run, no row errors | `200` | envelope, `dryRun: true`, `errors: []`, `created: []` |
| Dry run with row errors | `200` | envelope, `dryRun: true`, `errors` filled, `created: []` |
| Apply, no row errors | `201` | envelope, `dryRun: false`, `errors: []`, `created` filled |
| Apply with row errors (rejected, nothing written) | `422` | envelope, `dryRun: false`, `errors` filled, `created: []`, no `error` key |
| Replay | `201` | the stored original body with `replayed: true` |
| Known key with a different `projectId` or `csv` | `409` | `conflict()`: `idempotency key "<key>" was already used for a different import` |
| Request-level error | `400` | `badRequest()`, code `bad_request`, no row report |

Request-level messages (all with code `bad_request`, no new codes):

- `request body must be valid JSON` (already sent by the router), `request body must be a JSON object`
- `projectId is required`, `unknown project: <id>` (as in `POST /tasks`)
- `csv is required` (missing, or not a string)
- `csv header must be exactly title, priority, dueDate`
- `csv has no data rows`
- `dryRun must be a boolean`, `idempotencyKey must be a string` (when sent with the wrong type)

**Why:**

- One envelope gives the client one type to handle.
- `422` for a rejected apply keeps `400` meaning only "request-level error, no row report", so the status alone tells the two apart.
- `201` matches `created()` on `POST /tasks`.
- One entry per bad cell lets the client highlight each cell, so the user can fix everything at once.

**Rejected:**

- `400` or `200` for a rejected apply.
- One entry per row holding a `messages` array.
- Count fields.
- Specific request-level error codes.
- A separate envelope for each case.


## Comments

- From [What does an apply do with valid rows when some rows are invalid?](01-partial-apply-policy.md): the policy is all or nothing. "Apply with invalid rows" is therefore a rejection that creates nothing and returns the full row report. No partially-applied case exists, so 207 is off the table. Choose between 200, 400 and 422 for it.
- From [What does the idempotencyKey protect against, and what does a replay return?](02-idempotency-key-semantics.md): a replay returns the stored original status and body with `replayed: true`, so the envelope needs a `replayed` boolean (`false` on a first apply). Whether dry runs and rejections carry it too is up to you. Only a successful apply can be replayed, so a replay always looks like "apply, all rows valid". The conflict case is `409` from the existing `conflict()` (code `conflict`): here, decide only its message wording. Keys are optional and ignored on dry runs, so a missing key adds no new case.
