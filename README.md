# taskflow

A tiny task and project API for small teams. Create projects, file tasks against
them, move work through `todo` → `doing` → `done`, and archive what you no
longer need on the board.

## Requirements

- Node 18 or newer
- npm 9 or newer

## Getting started

```sh
npm install
npm run tests
npm run dev
```

The server listens on <http://localhost:4310>. Set `PORT` to use another port.

## Storage

Projects and tasks are stored in SQLite (`data/taskflow.db`). The database is
created on first start and survives restarts; delete the file to start from a
clean slate.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the API with file watching |
| `npm start` | Start the API once |
| `npm run tests` | Run the test suite |
| `npm run typecheck` | Type-check the project |

## API

See `fixtures/sample-requests.http` for a ready-to-run tour of the endpoints.
Every response is JSON; errors look like
`{"error":{"code":"...","message":"..."}}`.
