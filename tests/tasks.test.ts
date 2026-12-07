import type { Server } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/server.js';
import { store } from '../src/store/memory.js';

function listen(server: Server): Promise<string> {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (address === null || typeof address === 'string') {
        reject(new Error('expected the app to bind to a TCP port'));
        return;
      }
      resolve(`http://127.0.0.1:${address.port}`);
    });
  });
}

function readJson<T>(response: Response): Promise<T> {
  return response.json() as Promise<T>;
}

type Task = {
  id: string;
  projectId: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

const jsonHeaders = { 'content-type': 'application/json' };

describe('tasks', () => {
  let server: Server;
  let baseUrl = '';
  let projectId = '';

  beforeAll(async () => {
    server = createApp();
    baseUrl = await listen(server);
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error === undefined ? resolve() : reject(error)));
    });
  });

  beforeEach(async () => {
    store.reset();
    const response = await fetch(`${baseUrl}/projects`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ name: 'Roadmap' }),
    });
    const project = await readJson<{ id: string }>(response);
    projectId = project.id;
  });

  async function createTask(payload: Record<string, unknown>): Promise<Response> {
    return fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(payload),
    });
  }

  it('creates a task with defaults', async () => {
    const response = await createTask({ projectId, title: 'Write release notes' });
    const task = await readJson<Task>(response);

    expect(response.status).toBe(201);
    expect(task.id).toMatch(/^tsk_/);
    expect(task.status).toBe('todo');
    expect(task.priority).toBe('normal');
    expect(task.dueDate).toBeNull();
    expect(task.archivedAt).toBeNull();
  });

  it('returns a single task by id', async () => {
    const created = await createTask({ projectId, title: 'Triage inbox' });
    const task = await readJson<Task>(created);

    const response = await fetch(`${baseUrl}/tasks/${task.id}`);
    const body = await readJson<Task>(response);

    expect(response.status).toBe(200);
    expect(body.id).toBe(task.id);
    expect(body.title).toBe('Triage inbox');
  });

  it('returns 404 for an unknown task id', async () => {
    const response = await fetch(`${baseUrl}/tasks/tsk_missing`);

    expect(response.status).toBe(404);
  });

  it('filters tasks by project', async () => {
    const otherProjectResponse = await fetch(`${baseUrl}/projects`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ name: 'Support' }),
    });
    const otherProject = await readJson<{ id: string }>(otherProjectResponse);

    await createTask({ projectId, title: 'Roadmap item' });
    await createTask({ projectId: otherProject.id, title: 'Support item' });

    const response = await fetch(`${baseUrl}/tasks?projectId=${projectId}`);
    const tasks = await readJson<Task[]>(response);

    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.title).toBe('Roadmap item');
  });

  it('filters tasks by status', async () => {
    const created = await createTask({ projectId, title: 'In progress item' });
    const task = await readJson<Task>(created);
    await createTask({ projectId, title: 'Still queued' });

    await fetch(`${baseUrl}/tasks/${task.id}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ status: 'doing' }),
    });

    const response = await fetch(`${baseUrl}/tasks?status=doing`);
    const tasks = await readJson<Task[]>(response);

    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.id).toBe(task.id);
  });

  it('rejects an unknown status filter', async () => {
    const response = await fetch(`${baseUrl}/tasks?status=blocked`);

    expect(response.status).toBe(400);
  });

  it('updates a task', async () => {
    const created = await createTask({ projectId, title: 'Draft changelog' });
    const task = await readJson<Task>(created);

    const response = await fetch(`${baseUrl}/tasks/${task.id}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ title: 'Publish changelog', status: 'doing', priority: 'high' }),
    });
    const body = await readJson<Task>(response);

    expect(response.status).toBe(200);
    expect(body.title).toBe('Publish changelog');
    expect(body.status).toBe('doing');
    expect(body.priority).toBe('high');
  });

  it('clears a due date when null is sent', async () => {
    const created = await createTask({ projectId, title: 'Renew certificate', dueDate: '2999-12-31' });
    const task = await readJson<Task>(created);

    const response = await fetch(`${baseUrl}/tasks/${task.id}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ dueDate: null }),
    });
    const body = await readJson<Task>(response);

    expect(response.status).toBe(200);
    expect(body.dueDate).toBeNull();
  });

  it('deletes a task', async () => {
    const created = await createTask({ projectId, title: 'Temporary item' });
    const task = await readJson<Task>(created);

    const deleteResponse = await fetch(`${baseUrl}/tasks/${task.id}`, { method: 'DELETE' });
    expect(deleteResponse.status).toBe(204);

    const getResponse = await fetch(`${baseUrl}/tasks/${task.id}`);
    expect(getResponse.status).toBe(404);
  });

  it('rejects a task for an unknown project', async () => {
    const response = await createTask({ projectId: 'prj_missing', title: 'Orphan task' });

    expect(response.status).toBe(400);
  });

  it('rejects an invalid due date', async () => {
    const response = await createTask({ projectId, title: 'Bad date', dueDate: '31-12-2025' });

    expect(response.status).toBe(400);
  });

  it('rejects a title that is too long', async () => {
    const response = await createTask({ projectId, title: 'x'.repeat(121) });

    expect(response.status).toBe(400);
  });

  it('archives a single task', async () => {
    const created = await createTask({ projectId, title: 'Retire old endpoint' });
    const task = await readJson<Task>(created);

    const response = await fetch(`${baseUrl}/tasks/${task.id}/archive`, { method: 'POST' });
    const body = await readJson<Task>(response);

    expect(response.status).toBe(200);
    expect(body.archivedAt).not.toBeNull();
    expect(store.findTask(task.id)?.archivedAt).not.toBeNull();
  });
});
