import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { assertTranslationKeys, validateSchema } from '../../scripts/lib/validate.mjs';

async function readI18n(file) {
  return JSON.parse(await readFile(new URL(`../../src/i18n/${file}`, import.meta.url), 'utf8'));
}

test('VI schema rejects a missing required field', async () => {
  const [vi, schema] = await Promise.all([readI18n('vi.json'), readI18n('i18n.schema.json')]);
  assert.doesNotThrow(() => validateSchema(vi, schema, 'vi.json'));

  delete vi.home.title;
  assert.throws(() => validateSchema(vi, schema, 'vi.json'), /vi\.json: .*title/);
});

test('VI must contain every EN translation key even when the schema allows it to be optional', () => {
  const en = { home: { title: 'Home', subtitle: 'Welcome' } };
  const vi = { home: { title: 'Trang chủ' } };
  assert.throws(() => assertTranslationKeys(en, vi), /vi\.json is missing translation key "home\.subtitle"/);
});
