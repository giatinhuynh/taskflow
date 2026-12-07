# ADR 0003: Saved filters are shared, workspace-wide queries

- Status: accepted
- Date: 2026-12-09

The team asked whether saved filters should be personal or shared. The API has
no notion of who is calling it, so personal filters would first need user
identity, which is a far larger change than saved filters. We decided that a
saved filter belongs to the workspace, not to a person: every caller can list,
run and delete every saved filter, names are unique across the workspace, and
sharing a filter means sending its link. A saved filter stores the same
criteria `GET /tasks` accepts, so new task filters become available to saved
filters without extra work.

## Considered options

- **Personal, after adding user identity.** The right long-term shape, but it
  blocks saved filters on authentication work nobody has scoped.
- **Personal, with a client-supplied `owner` field.** Looks personal but
  nothing enforces it; any caller can read or delete anyone's filters by
  changing one field. Rejected as misleading.
- **Shared across the workspace.** Chosen. Matches how projects and tasks
  already work.

## Consequences

- Making filters personal later means deciding who owns the filters that
  already exist, and name uniqueness would move from workspace to person.
- Two people cannot both save a filter with the same name.
