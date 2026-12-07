# What does the idempotencyKey protect against, and what does a replay return?

Type: grilling
Status: resolved
Blocked by: none
Map: [CSV bulk import](../map.md)

## Question

The brief says that sending the same `idempotencyKey` twice must not create duplicate tasks and that the second response says it was replayed. Pin down exactly what that means:

1. **Required or optional.** Is the key required on an apply? Is it allowed or ignored on a dry run?
2. **Scope.** Is a key unique across the whole store or only within one project? Does the same key sent with a different `projectId` count as a replay, a conflict or a new import?
3. **What counts as "the same request".** Same key with a different `csv` body: replay the first result, reject with a `409` (`conflict()` already exists in `respond.ts`), or treat it as new?
4. **Which outcomes are recorded.** Does a dry run record the key? Does a request-level 400 record it? Does an apply with invalid rows record it? The answer may depend on the partial-apply ticket.
5. **What a replay returns.** The stored original response, a freshly built view of the tasks it created (which may since have been edited, archived or deleted), or only a pointer to them? How does the response say it was replayed: a body field, a header or the status code? Only our web client calls this endpoint.
6. **Lifetime.** Keys live in the in-memory store until `reset()` or a restart (settled by the brief and ADR 0001). Confirm that this needs no expiry.

Not a question: concurrent duplicate requests. The handler is synchronous in one process, so two requests can't interleave.

## Answer

Decided in a grilling session (2026-12-10). The key protects against **duplicate tasks from a retried successful apply**, and nothing else.

1. **Required or optional.** Optional on an apply. Without a key an apply has no replay protection, the same as `POST /tasks`. On a dry run the key is accepted and ignored: no lookup and nothing stored.
2. **Scope.** One key space for the whole store, not per project.
3. **What counts as "the same request".** A known key matches only when `projectId` and `csv` are byte-for-byte the same strings as in the recorded request. A match is a **replay**. A known key with a different `projectId` or `csv` gets `409` via the existing `conflict()` (code `conflict`) and creates nothing.
4. **Which outcomes are recorded.** Only an apply that created tasks. Dry runs, request-level `400`s and all-or-nothing rejections for row errors record nothing. So a client can fix the file and resend it under the same key, and that counts as a new request, not a `409`.
5. **What a replay returns.** The stored original response: the same status code and body, with `replayed: true` where the original said `replayed: false`. It is not rebuilt from the current tasks, so later edits, archives or deletes don't show up. The signal is that body field: no header and no special status code. The exact envelope and the success status (200 or 201) belong to [What are the response body and status code for each import case?](03-response-shapes-and-status-codes.md).
6. **Lifetime.** No expiry and no limit. Keys live until `reset()` or a restart (ADR 0001).


## Comments

- From [What does an apply do with valid rows when some rows are invalid?](01-partial-apply-policy.md): the policy is all or nothing. An apply with row errors writes no tasks, so for Q4 the choice is whether that rejection records the key. If it does, resending the fixed file under the same key would replay the rejection.
