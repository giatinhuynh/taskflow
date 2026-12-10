import type { ServerResponse } from 'node:http';

// Response descriptors. Handlers return one of these and the router writes it
// to the socket, which keeps route handlers free of Node response plumbing.

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
  };
};

export type ResponseSpec = {
  status: number;
  body?: unknown;
};

export function json(status: number, body: unknown): ResponseSpec {
  return { status, body };
}

export function created(body: unknown): ResponseSpec {
  return { status: 201, body };
}

export function noContent(): ResponseSpec {
  return { status: 204 };
}

export function badRequest(message: string): ResponseSpec {
  return json(400, { error: { code: 'bad_request', message } });
}

export function notFound(message: string): ResponseSpec {
  return json(404, { error: { code: 'not_found', message } });
}

export function conflict(message: string): ResponseSpec {
  return json(409, { error: { code: 'conflict', message } });
}

export function writeResponse(res: ServerResponse, spec: ResponseSpec): void {
  if (spec.status === 204 || spec.body === undefined) {
    res.writeHead(spec.status);
    res.end();
    return;
  }
  res.writeHead(spec.status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(spec.body));
}
