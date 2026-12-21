const encoder = new TextEncoder();

function compareUtf8(left: string, right: string): number {
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  const length = Math.min(a.length, b.length);
  for (let index = 0; index < length; index += 1) if (a[index] !== b[index]) return a[index] - b[index];
  return a.length - b.length;
}

function goString(value: string): string {
  const encoded = JSON.stringify(value);
  if (encoded === undefined) throw new Error('N03_GO_JSON_STRING_INVALID');
  return encoded.replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function goNumber(value: number): string {
  if (!Number.isFinite(value)) throw new Error('N03_GO_JSON_NUMBER_INVALID');
  return Object.is(value, -0) ? '-0' : JSON.stringify(value);
}

export function canonicalGoJson(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return goString(value);
  if (typeof value === 'number') return goNumber(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) return `[${value.map(item => item === undefined ? 'null' : canonicalGoJson(item)).join(',')}]`;
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record).filter(key => record[key] !== undefined).sort(compareUtf8);
    return `{${keys.map(key => `${goString(key)}:${canonicalGoJson(record[key])}`).join(',')}}`;
  }
  throw new Error('N03_GO_JSON_VALUE_UNSUPPORTED');
}

export function canonicalGoInt64(value: number): string {
  if (!Number.isSafeInteger(value)) throw new Error('N03_GO_INT64_OUT_OF_RANGE');
  return String(value);
}

export function canonicalGoStruct(fields: ReadonlyArray<readonly [string, unknown]>, int64Fields: readonly string[] = []): string {
  return `{${fields.map(([key, value]) => `${goString(key)}:${int64Fields.includes(key) ? canonicalGoInt64(value as number) : canonicalGoJson(value)}`).join(',')}}`;
}
