# Glossary

Shared vocabulary for this repository. When a term appears in a brief, an ADR
or a code review, it means exactly what is written here.

## Project

A named container for tasks. A project has an id, a unique name and a creation
timestamp. Tasks always belong to exactly one project.

## Task

A single piece of work inside a project. A task has a title, a status
(`todo`, `doing`, `done`), a priority (`low`, `normal`, `high`) and an optional
due date. It also carries `createdAt`, `updatedAt` and `archivedAt` timestamps.

## Archive

Moving a task out of the active board without deleting it. Archiving sets
`archivedAt` and keeps the record readable; it is not the same as deleting.

"Archive" is also used informally in planning conversations to mean "done".
The API keeps the two ideas apart: `status: "done"` marks work that finished,
while `archivedAt` marks a task that left the board. When a brief says
"archived", check which sense is meant.
