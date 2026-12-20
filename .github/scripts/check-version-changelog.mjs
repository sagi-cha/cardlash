#!/usr/bin/env node
// Fails a PR that does not bump the package version or add a matching changelog entry.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const baseRef = process.env.BASE_REF ?? 'origin/main';

const basePackage = JSON.parse(execFileSync('git', ['show', `${baseRef}:package.json`], { encoding: 'utf8' }));
const headPackage = JSON.parse(readFileSync('package.json', 'utf8'));
const headLock = JSON.parse(readFileSync('package-lock.json', 'utf8'));

const parts = version => version.split(/[.+-]/).slice(0, 3).map(part => Number.parseInt(part, 10) || 0);
const compare = (a, b) => {
  const left = parts(a);
  const right = parts(b);
  for (let i = 0; i < 3; i++) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return 0;
};

const problems = [];

if (compare(headPackage.version, basePackage.version) <= 0) {
  problems.push(
    `package.json version must be bumped above ${basePackage.version} (found ${headPackage.version}). ` +
      'Run: npm version <patch|minor|major> --no-git-tag-version',
  );
}

if (headLock.version !== headPackage.version || headLock.packages?.['']?.version !== headPackage.version) {
  problems.push(`package-lock.json is out of sync with package.json (${headPackage.version}). Re-run the version command.`);
}

const changelog = readFileSync('shared/changelog.ts', 'utf8');
const escaped = headPackage.version.split('.').join('\\.');
if (!new RegExp(`version:\\s*'${escaped}'`).test(changelog)) {
  problems.push(`shared/changelog.ts has no entry for ${headPackage.version}. Add one at the top of CHANGELOG.`);
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log(`Version ${basePackage.version} -> ${headPackage.version}, changelog entry present.`);
