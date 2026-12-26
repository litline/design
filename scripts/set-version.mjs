/**
 * Writes the version of a release where the package carries it: its package.json and `VERSION`.
 *
 *   node scripts/set-version.mjs 1.2.3
 */
import { readFile, writeFile } from 'node:fs/promises';

const [version] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version ?? '')) {
  console.error('Usage: node scripts/set-version.mjs <version>');
  process.exit(1);
}

const replace = async (path, pattern, text) => {
  const file = new URL(`../projects/litline/${path}`, import.meta.url);
  const source = await readFile(file, 'utf8');
  if (!pattern.test(source)) throw new Error(`No version found in ${path}`);
  await writeFile(file, source.replace(pattern, text));
  console.log(`${path} → ${version}`);
};

await replace('package.json', /"version": "[^"]*"/, `"version": "${version}"`);
await replace('src/version.ts', /new Version\('[^']*'\)/, `new Version('${version}')`);
