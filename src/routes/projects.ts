import type { Route } from '../http/router.js';
import { badRequest, conflict, created, json } from '../http/respond.js';
import { isRecord, readString } from '../shared/result.js';
import { store } from '../store/memory.js';

// Project routes. A project is the parent record for tasks: every task points
// at exactly one project, and project names stay unique within a workspace.

const MAX_PROJECT_NAME_LENGTH = 120;

export const projectRoutes: Route[] = [
  {
    method: 'GET',
    path: '/projects',
    handler: () => json(200, store.listProjects()),
  },
  {
    method: 'POST',
    path: '/projects',
    handler: (context) => {
      if (!isRecord(context.body)) return badRequest('request body must be a JSON object');

      const name = (readString(context.body, 'name') ?? '').trim();
      if (name.length === 0) return badRequest('name is required');
      if (name.length > MAX_PROJECT_NAME_LENGTH) {
        return badRequest(`name must be at most ${MAX_PROJECT_NAME_LENGTH} characters`);
      }
      if (store.findProjectByName(name) !== undefined) {
        return conflict(`a project named "${name}" already exists`);
      }

      return created(store.createProject(name));
    },
  },
];
