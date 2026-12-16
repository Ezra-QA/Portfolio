import Ajv, { type AnySchema, type ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);

// Compile each schema once and reuse the validator
const cache = new WeakMap<object, ValidateFunction>();

export interface SchemaResult {
  valid: boolean;
  errors: string;
}

export function validateSchema(schema: AnySchema & object, data: unknown): SchemaResult {
  let validate = cache.get(schema);
  if (!validate) {
    validate = ajv.compile(schema);
    cache.set(schema, validate);
  }
  const valid = validate(data);
  return { valid, errors: ajv.errorsText(validate.errors, { separator: '\n' }) };
}
