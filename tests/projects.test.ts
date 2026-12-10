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

type Project = { id: string; name: string; createdAt: string };

describe('projects', () => {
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

  it('starts with no projects', async () => {
    const response = await fetch(`${baseUrl}/projects`);
    const body = await readJson<Project[]>(response);

    expect(response.status).toBe(200);
    expect(body).toEqual([]);
  });

  it('creates a project', async () => {
    const response = await fetch(`${baseUrl}/projects`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Platform' }),
    });
    const body = await readJson<Project>(response);

    expect(response.status).toBe(201);
    expect(body.id).toMatch(/^prj_/);
    expect(body.name).toBe('Platform');
    expect(Number.isNaN(Date.parse(body.createdAt))).toBe(false);
    expect(store.listProjects()).toHaveLength(1);
  });

  it('rejects a blank name', async () => {
    const response = await fetch(`${baseUrl}/projects`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: '   ' }),
    });
    const body = await readJson<{ error: { code: string; message: string } }>(response);

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('bad_request');
    expect(body.error.message).toContain('name');
  });

  it('rejects a duplicate project name', async () => {
    const payload = {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Platform' }),
    };
    await fetch(`${baseUrl}/projects`, payload);
    const response = await fetch(`${baseUrl}/projects`, payload);
    const body = await readJson<{ error: { code: string } }>(response);

    expect(response.status).toBe(409);
    expect(body.error.code).toBe('conflict');
  });
});
