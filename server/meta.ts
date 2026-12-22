import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CHANGELOG } from '../shared/changelog';

function readVersion(): string {
  const candidates = [fileURLToPath(new URL('../package.json', import.meta.url)), resolve(process.cwd(), 'package.json')];
  for (const candidate of candidates) {
    try {
      const pkg = JSON.parse(readFileSync(candidate, 'utf8')) as { version?: string };
      if (pkg.version) return pkg.version;
    } catch {
      // try next candidate
    }
  }
  return '0.0.0';
}

const VERSION = readVersion();

export function getMeta(): { version: string; changelog: typeof CHANGELOG } {
  return { version: VERSION, changelog: CHANGELOG };
}
