import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const { GITHUB_OUTPUT, GITHUB_SHA, GITHUB_STEP_SUMMARY, RUNNER_TEMP,
  WRANGLER_OUTPUT_FILE_PATH, EXPECTED_COMMIT, PR_NUMBER } = process.env;
const mode = process.argv[2];
const isVersionId = value => /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);

if (mode === 'previous') {
  const { version_id, commit } = JSON.parse(readFileSync(
    join(RUNNER_TEMP, 'previous-production', 'production-version.txt'), 'utf8',
  ));
  if (!isVersionId(version_id) || commit !== EXPECTED_COMMIT) {
    throw new Error('Invalid L7 artifact: expected a version UUID and the originating run commit');
  }
  appendFileSync(GITHUB_OUTPUT, `version_id=${version_id}\n`);
} else {
  const entries = existsSync(WRANGLER_OUTPUT_FILE_PATH)
    ? readFileSync(WRANGLER_OUTPUT_FILE_PATH, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))
    : [];

  if (mode === 'preview') {
    const upload = entries.findLast(entry => entry.type === 'version-upload');
    const log = readFileSync(join(RUNNER_TEMP, 'upload.log'), 'utf8');
    const fallback = log.match(new RegExp(`https://pr-${PR_NUMBER}-[A-Za-z0-9.-]+\\.workers\\.dev`))?.[0];
    const url = (upload?.preview_alias_url || upload?.preview_url || fallback)?.replace(/\/$/, '');
    if (!url) throw new Error('Wrangler did not report a preview URL');
    appendFileSync(GITHUB_OUTPUT, `url=${url}\n`);
    appendFileSync(GITHUB_STEP_SUMMARY, `Preview: ${url}\n`);
  } else if (mode === 'verified') {
    const version_id = entries.findLast(entry => entry.type === 'deploy' && entry.version_id)?.version_id;
    if (!isVersionId(version_id)) throw new Error('Wrangler did not report a valid deployed version ID');
    writeFileSync(join(RUNNER_TEMP, 'production-version.txt'), JSON.stringify({ version_id, commit: GITHUB_SHA }) + '\n');
    appendFileSync(GITHUB_STEP_SUMMARY, `### Production deploy passed L7\n- Version ID: ${version_id}\n- Commit: ${GITHUB_SHA}\n`);
  }
}
