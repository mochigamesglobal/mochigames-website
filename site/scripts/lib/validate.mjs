import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

export function validateSchema(data, schema, filename) {
  const ajv = new Ajv2020({ allErrors: true });
  addFormats(ajv);
  if (!ajv.validate(schema, data)) {
    throw new Error(`${filename}: ${ajv.errorsText(ajv.errors)}`);
  }
}

// Compare keys recursively so new copy fields cannot silently disappear in VI.
export function assertTranslationKeys(en, vi, prefix = '') {
  for (const [key, value] of Object.entries(en)) {
    const path = prefix + key;
    if (!Object.hasOwn(vi, key)) {
      throw new Error(`vi.json is missing translation key "${path}"`);
    }
    if (value !== null && typeof value === 'object') {
      assertTranslationKeys(value, vi[key], path + '.');
    }
  }
}
