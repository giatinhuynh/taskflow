# taskflow

A small task and project app for teams: create projects, file tasks against them, and move work
through `todo` → `doing` → `done`. A JSON API with a simple page in the browser.

## Getting started

Needs Node 22 or newer.

```sh
npm ci
npm run dev
```

Open <http://localhost:4310>: pick a project to see its tasks. The demo data is reloaded on every
start; data lives in memory only. Set `PORT` to use another port.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the app with demo data and file watching |
| `npm start` | Start the app once, with demo data |
| `npm test` | Run the tests |
| `npm run typecheck` | Type-check the project |
| `npm run check` | Type-check, repo rules and tests |

## API

See `fixtures/sample-requests.http` for a tour of the endpoints. Every response is JSON; errors
look like `{"error":{"code":"...","message":"..."}}`.
