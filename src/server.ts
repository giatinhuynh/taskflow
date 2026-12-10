import { createServer, type Server } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRouter, type Route } from './http/router.js';
import { json } from './http/respond.js';
import { serveWeb } from './http/static.js';
import { archiveRoutes } from './routes/archive.js';
import { projectRoutes } from './routes/projects.js';
import { taskRoutes } from './routes/tasks.js';
import { seedDemoData } from './store/seed.js';

// HTTP entry point. `createApp` is exported so the test suite can start the
// same server on a random port; running this file directly loads the demo
// data, starts the listener below and keeps it alive. The browser app in web/
// is served at `/`; every other path is the JSON API.

const routes: Route[] = [
  { method: 'GET', path: '/health', handler: () => json(200, { ok: true }) },
  ...projectRoutes,
  ...taskRoutes,
  ...archiveRoutes,
];

export function createApp(): Server {
  const api = createRouter(routes);
  return createServer((req, res) => {
    void serveWeb(req, res).then((served) => (served ? undefined : api(req, res)));
  });
}

const port = Number(process.env.PORT ?? 4310);

const isDirectRun = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  seedDemoData();
  createApp().listen(port, () => {
    console.log(`taskflow listening on http://localhost:${port}`);
  });
}
