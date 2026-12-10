# ADR 0002: Due dates are local calendar days

- Status: accepted
- Date: 2026-06-09
- Owners: platform

## Context

A task due "on Friday" means Friday in the user's calendar, not a moment in
time. If we stored an instant (a timestamp), the same task could look overdue
in one time zone and not yet due in another, and a report run late in the day
would disagree with the board the user is looking at.

Most of our users work in a single office time zone today, but the API is
already reachable from laptops set to other zones.

## Decision

- `dueDate` is a string in `YYYY-MM-DD` form. It represents a local calendar
  day, not a UTC instant.
- A task becomes overdue only after the local day it is due has ended. The
  deadline is the end of that calendar day, not the start of it.
- Tasks without a due date are never overdue.
- Comparisons between a due date and "now" must use local day boundaries, so
  a task due today is not overdue for the whole of today.

## Consequences

- Archiving sweeps must not archive a task that is still due today; the sweep
  runs on day boundaries in the server's local time zone.
- Clients can send and display `YYYY-MM-DD` without any time zone conversion.
- If we ever need cross-zone teams, the rule to revisit is "which local zone";
  the representation as a bare calendar day stays correct.
- Tests for date comparisons should use dates far from the boundary so they
  stay readable, plus dedicated boundary cases for the behaviour above.
