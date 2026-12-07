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

const jsonHeaders = { 'content-type': 'application/json' };

describe('saved filters', () => {
  let server: Server;
  let baseUrl = '';

  beforeAll(async () => {
    server = createApp();
    baseUrl = await listen(server);
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error === undefined ? resolve() : reject(error)));
    });
  });

  beforeEach(() => {
    store.reset();
  });

  async function post(path: string, payload: Record<string, unknown>): Promise<Response> {
    return fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(payload),
    });
  }

  async function createProject(name: string): Promise<string> {
    const project = await readJson<{ id: string }>(await post('/projects', { name }));
    return project.id;
  }

  it('applies a saved filter to the task list', async () => {
    const roadmapId = await createProject('Roadmap');
    const supportId = await createProject('Support');
    await post('/tasks', { projectId: roadmapId, title: 'Roadmap item' });
    await post('/tasks', { projectId: supportId, title: 'Support item' });

    const saveResponse = await post('/filters', { name: 'Support', projectId: supportId });
    const filter = await readJson<{ id: string; name: string }>(saveResponse);

    expect(saveResponse.status).toBe(201);
    expect(filter.id).toMatch(/^flt_/);
    expect(filter.name).toBe('Support');

    const response = await fetch(`${baseUrl}/tasks?filter=${filter.id}`);
    const tasks = await readJson<{ title: string }[]>(response);

    expect(response.status).toBe(200);
    expect(tasks.map((task) => task.title)).toEqual(['Support item']);
  });

  it('applies a saved status filter', async () => {
    const projectId = await createProject('Roadmap');
    const started = await readJson<{ id: string }>(
      await post('/tasks', { projectId, title: 'Started item' }),
    );
    await post('/tasks', { projectId, title: 'Queued item' });
    await fetch(`${baseUrl}/tasks/${started.id}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ status: 'doing' }),
    });

    const filter = await readJson<{ id: string }>(await post('/filters', { name: 'In progress', status: 'doing' }));
    const response = await fetch(`${baseUrl}/tasks?filter=${filter.id}`);
    const tasks = await readJson<{ title: string }[]>(response);

    expect(tasks.map((task) => task.title)).toEqual(['Started item']);
  });

  it('returns 404 for an unknown saved filter', async () => {
    const response = await fetch(`${baseUrl}/tasks?filter=flt_missing`);

    expect(response.status).toBe(404);
  });
});
