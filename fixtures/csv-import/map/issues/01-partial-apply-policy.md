# What does an apply do with valid rows when some rows are invalid?

Type: grilling
Status: resolved
Blocked by: none
Map: [CSV bulk import](../map.md)

## Question

The request is an apply when `dryRun` is absent or false. If the CSV has some valid rows and some invalid ones, what happens to the valid rows?

Options to weigh:

- **All or nothing.** Create no tasks, return the full row report, and the client fixes the file and resends.
- **Partial.** Create the valid rows, report the invalid ones, and the client re-imports only the fixes.
- **Client chooses.** A request flag picks one of the two above. This adds a field the brief doesn't mention.

Inputs to the decision:

- The brief says an apply creates the tasks "from the plan in one go". Settle whether "plan" means every row or only the valid ones.
- A dry run already exists so the client can see the errors before an apply.
- Partial apply interacts with retries. After a partial apply, the client fixes the bad rows and sends again. Does it resend the whole file, which would duplicate the good rows, or only the fixed rows? Duplicate titles are allowed, so nothing catches this.
- Files are at most about 400 rows, and the store is synchronous and single-process. Either option is cheap to make atomic, so cost doesn't decide it.

Out of this ticket: replay behaviour (the idempotency ticket) and the exact body and status (the response-shapes ticket). Only decide the behaviour here.

## Comments

## Answer

**All or nothing.** If a file has even one row error, the apply creates no tasks. It returns the full row report, the same one a dry run would give, and the client fixes the file and resends it whole. If there are no row errors, the apply creates every task in the import plan in one atomic step.

- **"The plan" means the import plan**: the normalized valid rows of the file. A dry run and an apply build the same plan from the same file. An apply carries the plan out only when it is complete (no row errors).
- **Why:** the dry run already shows errors before an apply. Partial apply plus the natural "resend the fixed file" step would duplicate the good rows with nothing to catch it (duplicate titles are allowed). It would also leave idempotency with no good answer: the same key replays the partial result, and a new key duplicates rows. "In one go" in the brief reads as atomic. A client-chosen flag would add a field the brief doesn't ask for.
- **Rejected:** partial apply, and a client-chosen mode flag.

Effect on the other tickets: there is no "partially applied" case. An apply with row errors is a rejection that writes nothing. That is the outcome the idempotency ticket must decide whether to record, and the case the response-shapes ticket must give a status for (207 drops out).
