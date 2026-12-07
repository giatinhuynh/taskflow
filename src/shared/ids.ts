import { randomUUID } from 'node:crypto';

// Prefixed ids keep records easy to tell apart in logs and fixtures.

export function newId(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}
