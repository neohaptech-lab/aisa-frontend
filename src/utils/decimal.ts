const PERCENT_PATTERN = /^\d{1,3}(\.\d{1,2})?$/;

/**
 * Parses a percentage string such as "12.5" into integer hundredths (1250n)
 * using string handling only. Returns null when the value is not valid.
 */
export function parseHundredths(value: string | null | undefined): bigint | null {
  const trimmed = value?.trim() ?? '';
  if (!PERCENT_PATTERN.test(trimmed)) {
    return null;
  }
  const [intPart, fracPart = ''] = trimmed.split('.');
  return BigInt(intPart) * 100n + BigInt((fracPart + '00').slice(0, 2));
}

/** Sums percentage strings in hundredths. Invalid or empty values count as 0. */
export function sumHundredths(values: (string | null | undefined)[]): bigint {
  return values.reduce<bigint>(
    (total, value) => total + (parseHundredths(value) ?? 0n),
    0n,
  );
}

/** Formats integer hundredths as a decimal string with 2 places, e.g. 10000n -> "100.00". */
export function formatHundredths(hundredths: bigint): string {
  const negative = hundredths < 0n;
  const abs = negative ? -hundredths : hundredths;
  const text = `${abs / 100n}.${(abs % 100n).toString().padStart(2, '0')}`;
  return negative ? `-${text}` : text;
}

export const HUNDRED_PERCENT = 10000n;
