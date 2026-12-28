export const MONEY_INPUT_PATTERN = /^\d{1,12}(\.\d{1,2})?$/;

/**
 * Parses a decimal money string into integer cents (`bigint`) without float math.
 * Returns `null` if the value is not a valid non-negative money string.
 */
export function parseMoneyCents(value: string | null | undefined): bigint | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(trimmed);
  if (!match) {
    return null;
  }
  const intPart = BigInt(match[1]);
  const fracPart = BigInt((match[2] ?? '').padEnd(2, '0'));
  return intPart * 100n + fracPart;
}

/**
 * Compares two non-negative decimal money strings using exact integer cents.
 * Returns `true` if `a > b`, `false` otherwise (or if either cannot be parsed).
 */
export function isMoneyGreaterThan(a: string, b: string): boolean {
  const centsA = parseMoneyCents(a);
  const centsB = parseMoneyCents(b);
  if (centsA === null || centsB === null) {
    return false;
  }
  return centsA > centsB;
}
