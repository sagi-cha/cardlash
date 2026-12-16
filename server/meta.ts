import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { CHANGELOG } from '../shared/changelog';

function readVersion(): string {
  try {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as { version?: string };
    return pkg.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

const VERSION = readVersion();

export function getMeta(): { version: string; changelog: typeof CHANGELOG } {
  return { version: VERSION, changelog: CHANGELOG };
}
