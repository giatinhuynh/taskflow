import { newId } from '../shared/ids.js';

export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high';

export type Task = {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskPatch = {
  title?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
};

// Task records and the helpers that build and update them. Routes own
// validation and HTTP responses; the code below only knows the shape of a
// task and the timestamps that accompany every write.

export const TASK_STATUSES: readonly TaskStatus[] = ['todo', 'doing', 'done'];
export const TASK_PRIORITIES: readonly TaskPriority[] = ['low', 'normal', 'high'];

export const MAX_TITLE_LENGTH = 120;

export function validateTaskTitle(title: string): string | null {
  const trimmed = title.trim();
  if (trimmed.length === 0) return 'title is required';
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return `title must be at most ${MAX_TITLE_LENGTH} characters`;
  }
  return null;
}

export function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value);
}

export function isTaskPriority(value: string): value is TaskPriority {
  return TASK_PRIORITIES.some((priority) => priority === value);
}

export function buildTask(input: {
  projectId: string;
  title: string;
  priority: TaskPriority;
  dueDate: string | null;
}): Task {
  const timestamp = new Date().toISOString();
  return {
    id: newId('tsk'),
    projectId: input.projectId,
    title: input.title.trim(),
    status: 'todo',
    priority: input.priority,
    dueDate: input.dueDate,
    archivedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function applyTaskPatch(task: Task, patch: TaskPatch): Task {
  return {
    ...task,
    ...(patch.title === undefined ? {} : { title: patch.title.trim() }),
    ...(patch.status === undefined ? {} : { status: patch.status }),
    ...(patch.priority === undefined ? {} : { priority: patch.priority }),
    ...(patch.dueDate === undefined ? {} : { dueDate: patch.dueDate }),
    updatedAt: new Date().toISOString(),
  };
}

export function archiveTaskRecord(task: Task): Task {
  const timestamp = new Date().toISOString();
  return { ...task, archivedAt: timestamp, updatedAt: timestamp };
}
