import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const lockfilePath = path.resolve(__dirname, '..', 'package-lock.json');
const allowedHosts = new Set(['registry.npmjs.org']);

const lockfile = JSON.parse(await readFile(lockfilePath, 'utf8'));
const invalidResolutions = Object.entries(lockfile.packages ?? {})
  .map(([packagePath, metadata]) => ({ packagePath, resolved: metadata?.resolved }))
  .filter(({ resolved }) => resolved && !allowedHosts.has(new URL(resolved).host));

if (invalidResolutions.length > 0) {
  console.error('Lockfile validation failed: dependencies must resolve from the public npm registry.');

  for (const { packagePath, resolved } of invalidResolutions) {
    console.error(`- ${packagePath}: ${resolved}`);
  }

  process.exit(1);
}

console.log('Lockfile registry validation passed.');
