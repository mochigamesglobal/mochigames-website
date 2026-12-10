import { manifest, sha256 } from '../../scripts/check-dist.mjs';

const contentTypes = {
  '/app-ads.txt': 'text/plain',
  '/assets/styles.css': 'text/css',
};

async function check(baseUrl, path, expectedHash, method) {
  const result = { path, method, status: '', sha256: '', error: '' };
  try {
    const response = await fetch(new URL(path, baseUrl), {
      method,
      redirect: 'manual',
      signal: AbortSignal.timeout(15_000),
    });
    result.status = response.status;
    const errors = [];
    if (response.status !== 200) {
      const location = response.headers.get('location');
      errors.push(`Expected 200, received ${response.status}${location ? ` → ${location}` : ''}`);
    }

    const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    const expectedType = contentTypes[path];
    if (expectedType && contentType !== expectedType) {
      errors.push(`Expected Content-Type ${expectedType}, received ${contentType ?? '(missing)'}`);
    }

    if (expectedHash && method === 'GET' && response.status === 200) {
      const hash = sha256(Buffer.from(await response.arrayBuffer()));
      result.sha256 = hash === expectedHash ? 'OK' : hash;
      if (hash !== expectedHash) {
        errors.push(`SHA-256 mismatch (expected ${expectedHash})`);
      }
    } else {
      await response.body?.cancel();
    }
    result.error = errors.join(' | ');
  } catch (error) {
    const code = error.cause?.code ?? error.code;
    result.error = code ? `${code}: ${error.cause?.message ?? error.message}` : error.message;
  }
  return result;
}

async function main(baseUrl, checkHomepages) {
  if (!URL.canParse(baseUrl) || !['http:', 'https:'].includes(new URL(baseUrl).protocol)) {
    console.error('Usage: node tests/smoke/legal.mjs <http(s)://baseUrl> [--homepages]');
    return 1;
  }

  const checks = Object.entries(manifest).flatMap(([path, hash]) =>
    ['GET', 'HEAD'].map(method => check(baseUrl, path, hash, method)),
  );
  if (checkHomepages) {
    for (const path of ['/', '/vi/']) checks.push(check(baseUrl, path, undefined, 'GET'));
  }
  const results = await Promise.all(checks);
  console.table(results);

  if (results.some(({ error }) => error.startsWith('ENOTFOUND:'))) {
    console.error(`DNS lookup failed (ENOTFOUND) for ${new URL(baseUrl).hostname}`);
    return 2;
  }
  return results.some(({ error }) => error) ? 1 : 0;
}

process.exitCode = await main(process.argv[2], process.argv[3] === '--homepages');
