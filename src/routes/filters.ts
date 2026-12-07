import { isTaskStatus } from '../domain/task.js';
import type { Route } from '../http/router.js';
import { badRequest, created } from '../http/respond.js';
import { isRecord, readString } from '../shared/result.js';
import { store, type TaskFilter } from '../store/memory.js';

// Saved filter routes. A saved filter stores a named set of `GET /tasks`
// criteria; clients apply it with `GET /tasks?filter=<id>`.

export const filterRoutes: Route[] = [
  {
    method: 'POST',
    path: '/filters',
    handler: (context) => {
      if (!isRecord(context.body)) return badRequest('request body must be a JSON object');

      const name = (readString(context.body, 'name') ?? '').trim();
      if (name.length === 0) return badRequest('name is required');

      const criteria: TaskFilter = {};
      const projectId = readString(context.body, 'projectId');
      if (projectId !== null) criteria.projectId = projectId;

      const status = readString(context.body, 'status');
      if (status !== null && !isTaskStatus(status)) {
        return badRequest('status must be one of todo, doing, done');
      }
      if (status !== null) criteria.status = status;

      return created(store.createFilter(name, criteria));
    },
  },
];
