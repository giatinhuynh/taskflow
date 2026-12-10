import { isOverdue } from '../domain/date.js';
import { archiveTaskRecord } from '../domain/task.js';
import type { Route } from '../http/router.js';
import { json, notFound } from '../http/respond.js';
import { store } from '../store/memory.js';

// Archive routes. Archiving keeps a record readable while removing it from the
// day-to-day task list; the single-task route and the sweep share the same
// timestamp helper.

export const archiveRoutes: Route[] = [
  {
    method: 'POST',
    path: '/tasks/:id/archive',
    handler: (context) => {
      const task = store.findTask(context.params.id ?? '');
      if (task === undefined) return notFound('task not found');
      return json(200, store.saveTask(archiveTaskRecord(task)));
    },
  },
  {
    method: 'POST',
    path: '/archive/run',
    handler: () => {
      // Sweep every open task whose due date has already passed.
      const overdue = store
        .listTasks()
        .filter((task) => task.archivedAt === null && task.dueDate !== null && isOverdue(task.dueDate));
      const archived = overdue.map((task) => store.saveTask(archiveTaskRecord(task)));
      return json(200, { archived: archived.length, tasks: archived });
    },
  },
];
