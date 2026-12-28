const MONEY_INPUT_PATTERN = /^([+-])?(?:(\d+)(?:\.(\d{1,2}))?|\.(\d{1,2}))$/;

/**
 * Parses a decimal money string (up to 2 decimal places) into integer hundredths
 * (`bigint`) without using floating-point arithmetic. Returns `null` for empty
 * or invalid inputs.
 */
export function parseMoneyToHundredths(
  value: string | null | undefined,
): bigint | null {
  if (value == null) {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const match = MONEY_INPUT_PATTERN.exec(trimmed);
  if (!match) {
    return null;
  }

  const isNegative = match[1] === '-';
  const intDigits = match[2] ?? '0';
  const fracDigits = (match[3] ?? match[4] ?? '').padEnd(2, '0');
  const cents = BigInt(intDigits) * 100n + BigInt(fracDigits);

  return isNegative ? -cents : cents;
}

/**
 * Converts integer hundredths (`bigint`) to a 2-decimal money string.
 */
export function hundredthsToMoneyString(cents: bigint): string {
  const isNegative = cents < 0n;
  const abs = isNegative ? -cents : cents;
  const intPart = (abs / 100n).toString();
  const fracPart = (abs % 100n).toString().padStart(2, '0');
  return `${isNegative ? '-' : ''}${intPart}.${fracPart}`;
}

/**
 * Sums an array of money strings in integer hundredths and returns both the
 * `bigint` total and its `"0.00"` string representation.
 */
export function sumMoneyHundredths(
  values: (string | null | undefined)[],
): { cents: bigint; formatted: string } {
  let total = 0n;
  for (const value of values) {
    const parsed = parseMoneyToHundredths(value);
    if (parsed !== null) {
      total += parsed;
    }
  }
  return {
    cents: total,
    formatted: hundredthsToMoneyString(total),
  };
}
