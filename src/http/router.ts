import type { IncomingMessage, ServerResponse } from 'node:http';
import { err, isRecord, ok, type Result } from '../shared/result.js';
import { badRequest, notFound, writeResponse, type ResponseSpec } from './respond.js';

// Minimal route table and request plumbing.
//
// Routes are matched by method and path, with `:name` segments captured into
// `context.params`. Body parsing happens here, so handlers see either
// `undefined` or a parsed JSON value and never touch the raw stream.

export type RequestContext = {
  method: string;
  path: string;
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
};

export type Handler = (context: RequestContext) => ResponseSpec | Promise<ResponseSpec>;

export type Route = {
  method: string;
  path: string;
  handler: Handler;
};

type Segment =
  | { kind: 'literal'; value: string }
  | { kind: 'param'; name: string };

type CompiledRoute = {
  method: string;
  segments: Segment[];
  handler: Handler;
};

function splitPath(path: string): string[] {
  return path.split('/').filter((part) => part.length > 0);
}

function parseSegments(path: string): Segment[] {
  return splitPath(path).map((part) => {
    if (part.startsWith(':')) {
      return { kind: 'param', name: part.slice(1) };
    }
    return { kind: 'literal', value: part };
  });
}

function match(routeSegments: Segment[], pathSegments: string[]): Record<string, string> | null {
  if (routeSegments.length !== pathSegments.length) return null;
  const params: Record<string, string> = {};
  for (let index = 0; index < routeSegments.length; index += 1) {
    const routeSegment = routeSegments[index];
    const pathSegment = pathSegments[index];
    if (routeSegment === undefined || pathSegment === undefined) return null;
    if (routeSegment.kind === 'literal') {
      if (routeSegment.value !== pathSegment) return null;
      continue;
    }
    params[routeSegment.name] = decodeURIComponent(pathSegment);
  }
  return params;
}

async function readBody(req: IncomingMessage): Promise<Result<unknown>> {
  let raw = '';
  for await (const chunk of req) {
    raw += String(chunk);
    if (raw.length > 1_000_000) return err('request body is too large');
  }
  if (raw.trim().length === 0) return ok(undefined);
  try {
    return ok(JSON.parse(raw));
  } catch {
    return err('request body must be valid JSON');
  }
}

export function createRouter(routes: Route[]): (req: IncomingMessage, res: ServerResponse) => Promise<void> {
  const compiled: CompiledRoute[] = routes.map((route) => ({
    method: route.method.toUpperCase(),
    segments: parseSegments(route.path),
    handler: route.handler,
  }));

  return async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const method = (req.method ?? 'GET').toUpperCase();
    const pathSegments = splitPath(url.pathname);

    for (const route of compiled) {
      if (route.method !== method) continue;
      const params = match(route.segments, pathSegments);
      if (params === null) continue;

      const body = await readBody(req);
      if (!body.ok) {
        writeResponse(res, badRequest(body.error));
        return;
      }
      if (!isRecord(body.value) && body.value !== undefined) {
        writeResponse(res, badRequest('request body must be a JSON object'));
        return;
      }

      const spec = await route.handler({
        method,
        path: url.pathname,
        params,
        query: url.searchParams,
        body: body.value,
      });
      writeResponse(res, spec);
      return;
    }

    writeResponse(res, notFound(`no route for ${method} ${url.pathname}`));
  };
}
