import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
export const manifest = JSON.parse(await readFile(new URL('../legal-manifest.json', import.meta.url), 'utf8'));

export function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export async function checkDist(directory = dist) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const forbidden = new Set(['docs', '.agents', '.codex', '.kcgames', '.git']);
  for (const entry of entries) {
    if (entry.isSymbolicLink() || forbidden.has(entry.name) || entry.name.startsWith('.env')) {
      throw new Error(`Unexpected dist entry: ${join(entry.parentPath, entry.name)}`);
    }
  }

  for (const file of ['_headers', '_redirects', '404.html', 'vi/404.html', 'sitemap.xml', 'robots.txt']) {
    await readFile(join(directory, file));
  }

  // Manifest digests are the baseline from the byte-for-byte public snapshot.
  if (Object.keys(manifest).length !== 8) {
    throw new Error('The legal manifest must contain 8 files');
  }
  for (const [path, expected] of Object.entries(manifest)) {
    const bytes = await readFile(join(directory, path.slice(1)));
    if (sha256(bytes) !== expected) {
      throw new Error(`Legal file SHA-256 mismatch: ${path}`);
    }
  }
}

if (import.meta.main) {
  await checkDist();
  console.log('dist verified, including all 8 legal files');
}
