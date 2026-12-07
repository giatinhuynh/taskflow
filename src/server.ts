import { createServer, type Server } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRouter, type Route } from './http/router.js';
import { json } from './http/respond.js';
import { archiveRoutes } from './routes/archive.js';
import { filterRoutes } from './routes/filters.js';
import { projectRoutes } from './routes/projects.js';
import { taskRoutes } from './routes/tasks.js';

// HTTP entry point. `createApp` is exported so the test suite can start the
// same server on a random port; running this file directly starts the
// listener below and keeps it alive.

const routes: Route[] = [
  { method: 'GET', path: '/health', handler: () => json(200, { ok: true }) },
  ...projectRoutes,
  ...taskRoutes,
  ...archiveRoutes,
  ...filterRoutes,
];

export function createApp(): Server {
  return createServer(createRouter(routes));
}

const port = Number(process.env.PORT ?? 4310);

const isDirectRun = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  createApp().listen(port, () => {
    console.log(`taskflow listening on http://localhost:${port}`);
  });
}
