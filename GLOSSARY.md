# Glossary

Shared vocabulary for this repository. When a term appears in a brief, an ADR
or a code review, it means exactly what is written here.

## Workspace

The one shared set of projects, tasks and saved filters that every caller
sees. There is exactly one workspace; nothing in it belongs to a particular
person.
_Avoid_: team

## Project

A named container for tasks. A project has an id, a unique name and a creation
timestamp. Tasks always belong to exactly one project.

## Task

A single piece of work inside a project. A task has a title, a status
(`todo`, `doing`, `done`), a priority (`low`, `normal`, `high`) and an optional
due date. It also carries `createdAt`, `updatedAt` and `archivedAt` timestamps.

## Open

A task whose status is `todo` or `doing`. Being open says nothing about the
archive: an archived task that is not done is still open.
_Avoid_: not done, active, pending

## Overdue

A task whose due date is a calendar day that has already ended. A task without
a due date is never overdue. See ADR 0002 for which calendar applies.
_Avoid_: late

## Week

Monday to Sunday, counted in calendar days. "Last week" is always the previous
Monday-to-Sunday week, never the last seven days.
_Avoid_: last 7 days

## Saved filter

A named set of task criteria that anyone in the workspace can run again. It
stores the criteria, not the tasks they currently match.
_Avoid_: view, saved search, preset, smart list

## Archive

Moving a task out of the active board without deleting it. Archiving sets
`archivedAt` and keeps the record readable; it is not the same as deleting.

"Archive" is also used informally in planning conversations to mean "done".
The API keeps the two ideas apart: `status: "done"` marks work that finished,
while `archivedAt` marks a task that left the board. When a brief says
"archived", check which sense is meant.
