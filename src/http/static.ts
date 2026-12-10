import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Serves the browser app in web/ for GET requests: `/` is web/index.html, and
// `/<file>` is a file directly inside web/. Anything else falls through to the
// JSON API, so the API routes never change.

const WEB_DIR = fileURLToPath(new URL('../../web/', import.meta.url));
const SAFE_NAME = /^[A-Za-z0-9_-]+\.(html|css|js|svg|ico)$/;
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

export async function serveWeb(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  const name = path === '/' ? 'index.html' : path.slice(1);
  if (!SAFE_NAME.test(name)) return false;
  try {
    const body = await readFile(join(WEB_DIR, name));
    res.writeHead(200, { 'content-type': TYPES[extname(name)] ?? 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : body);
    return true;
  } catch {
    return false;
  }
}
