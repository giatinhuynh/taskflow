import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/server.js';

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

describe('health endpoint', () => {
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

  it('reports that the API is up', async () => {
    const response = await fetch(`${baseUrl}/health`);
    const body = await readJson<{ ok: boolean }>(response);

    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
  });

  it('returns a JSON error for unknown routes', async () => {
    const response = await fetch(`${baseUrl}/does-not-exist`);
    const body = await readJson<{ error: { code: string; message: string } }>(response);

    expect(response.status).toBe(404);
    expect(body.error.code).toBe('not_found');
    expect(typeof body.error.message).toBe('string');
  });

  it('rejects malformed JSON with a 400', async () => {
    const response = await fetch(`${baseUrl}/projects`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{not json',
    });
    const body = await readJson<{ error: { code: string } }>(response);

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('bad_request');
  });
});
