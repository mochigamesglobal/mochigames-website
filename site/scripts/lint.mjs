import { execFileSync } from 'node:child_process';
import { glob } from 'node:fs/promises';
import { sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { manifest } from './check-dist.mjs';

const site = fileURLToPath(new URL('../', import.meta.url));
for await (const script of glob('scripts/**/*.mjs', { cwd: site })) {
  execFileSync(process.execPath, ['--check', script], { cwd: site, stdio: 'inherit' });
}

// Filter by manifest path so every preserved legal HTML file bypasses lint.
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const htmlFiles = [];
for await (const file of glob('**/*.html', { cwd: dist })) {
  if (!Object.hasOwn(manifest, '/' + file.split(sep).join('/'))) {
    htmlFiles.push('dist/' + file);
  }
}
if (htmlFiles.length === 0) {
  throw new Error('No generated HTML found; build dist before linting');
}
execFileSync('html-validate', htmlFiles, {
  cwd: site,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
