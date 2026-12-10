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

A task that is finished and has left the list: its status is `done` and its `archivedAt`
timestamp is set. An archived task stays readable; archiving is not deleting.
