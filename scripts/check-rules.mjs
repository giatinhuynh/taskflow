#!/usr/bin/env node
// Deterministic repository guardrails: no dependencies, no network, no clock.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC_DIR = join(ROOT, 'src');
const COMMENT_RATIO_LIMIT = 0.15;

function walk(dir) {
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  const files = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

function displayPath(file) {
  return relative(ROOT, file).split('\\').join('/');
}

const sourceFiles = walk(SRC_DIR)
  .filter((file) => file.endsWith('.ts'))
  .sort();

const rule1 = [];
const rule2 = [];
const rule4 = [];
let commentLines = 0;
let sourceLines = 0;
let ownedTodos = 0;

for (const file of sourceFiles) {
  const path = displayPath(file);
  const lines = readFileSync(file, 'utf8').split('\n');

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const number = index + 1;
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;

    sourceLines += 1;
    if (/^(\/\/|\/\*|\*)/.test(trimmed)) commentLines += 1;

    if (line.includes('console.log')) {
      const isListenLine = path === 'src/server.ts' && line.includes('listening');
      if (!isListenLine) {
        rule1.push(`${path}:${number} console.log is only allowed on the listen line in src/server.ts`);
      }
    }

    if (!path.startsWith('src/shared/')) {
      const withoutAsConst = line.replace(/\bas const\b/g, '');
      if (/\bas\s+[A-Za-z<{(]/.test(withoutAsConst)) {
        rule2.push(`${path}:${number} type assertion "as" is only allowed under src/shared/`);
      }
    }

    const todoIndex = line.indexOf('TODO');
    if (todoIndex !== -1) {
      if (/TODO\([A-Za-z0-9_.-]+\):/.test(line)) {
        ownedTodos += 1;
      } else {
        rule4.push(`${path}:${number} TODO must be written as TODO(owner):`);
      }
    }
  }
}

const commentRatio = sourceLines === 0 ? 0 : commentLines / sourceLines;

const results = [
  {
    id: 'rule-1',
    ok: rule1.length === 0,
    summary: `no console.log outside the listen line (${rule1.length} found)`,
    details: rule1,
  },
  {
    id: 'rule-2',
    ok: rule2.length === 0,
    summary: `no "as" type assertions outside src/shared (${rule2.length} found)`,
    details: rule2,
  },
  {
    id: 'rule-3',
    ok: commentRatio < COMMENT_RATIO_LIMIT,
    summary: `comment ratio ${(commentRatio * 100).toFixed(1)}% (${commentLines}/${sourceLines} lines, limit 15.0%)`,
    details: [
      `src/**/*.ts comment ratio is ${(commentRatio * 100).toFixed(1)}%, above the 15.0% limit`,
    ],
  },
  {
    id: 'rule-4',
    ok: rule4.length === 0,
    summary: `every TODO has an owner (${ownedTodos} compliant, ${rule4.length} bare)`,
    details: rule4,
  },
];

console.log(`check-rules: ${sourceFiles.length} TypeScript files under src/`);
let failed = 0;
for (const result of results) {
  if (result.ok) {
    console.log(`PASS ${result.id} ${result.summary}`);
    continue;
  }
  failed += 1;
  console.log(`FAIL ${result.id} ${result.summary}`);
  for (const detail of result.details) console.log(`     ${detail}`);
}

if (failed > 0) {
  console.error(`${failed} rule(s) failed.`);
  process.exit(1);
}
console.log('All rules passed.');
