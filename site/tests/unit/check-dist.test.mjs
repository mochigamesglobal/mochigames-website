import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkDist } from '../../scripts/check-dist.mjs';

test('checkDist detects a one-byte change in a legal file', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'website-dist-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await cp(new URL('../../public/', import.meta.url), directory, { recursive: true });
  await mkdir(join(directory, 'vi'));
  for (const file of ['_redirects', '404.html', 'vi/404.html', 'sitemap.xml', 'robots.txt']) {
    await writeFile(join(directory, file), '');
  }

  await checkDist(directory);
  const policy = join(directory, 'privacy-policy.html');
  const bytes = await readFile(policy);
  bytes[0] ^= 1;
  await writeFile(policy, bytes);
  await assert.rejects(checkDist(directory), /Legal file SHA-256 mismatch: \/privacy-policy\.html/);
});
