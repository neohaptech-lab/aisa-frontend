import dayjs from 'dayjs';

export interface FormatMoneyOptions {
  /** Prepend `"Rs "` to the formatted output. */
  prefix?: boolean;
}

export interface FormatDateOptions {
  /** Include 12-hour time (`DD-MMM-YYYY, hh:mm A`). */
  withTime?: boolean;
}

const MONEY_PATTERN = /^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))$/;

/**
 * Formats a decimal money string with 2 decimal places, thousand separators,
 * negatives in brackets, and an optional `"Rs "` prefix without floating-point math.
 */
export function formatMoney(
  value: string | null | undefined,
  options?: boolean | FormatMoneyOptions,
): string {
  if (value == null) {
    return '-';
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return '-';
  }

  const match = MONEY_PATTERN.exec(trimmed);
  if (!match) {
    return '-';
  }

  const isNegativeSign = match[1] === '-';
  const intDigits = match[2] ?? '0';
  const fracDigits = match[3] ?? match[4] ?? '';

  const paddedFrac = (fracDigits + '000').slice(0, 3);
  let cents = BigInt(intDigits) * 100n + BigInt(paddedFrac.slice(0, 2));
  if (paddedFrac[2] >= '5') {
    cents += 1n;
  }

  const isNegative = isNegativeSign && cents > 0n;
  const intStr = (cents / 100n).toString();
  const decStr = (cents % 100n).toString().padStart(2, '0');

  const withCommas = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const formatted = `${withCommas}.${decStr}`;
  const body = isNegative ? `(${formatted})` : formatted;

  const withPrefix =
    typeof options === 'boolean' ? options : Boolean(options?.prefix);

  return withPrefix ? `Rs ${body}` : body;
}

/**
 * Formats a date string or Date as `DD-MMM-YYYY`, or `DD-MMM-YYYY, hh:mm A`
 * when `withTime` is enabled.
 */
export function formatDate(
  value: string | Date | null | undefined,
  options?: boolean | FormatDateOptions,
): string {
  if (value == null || value === '') {
    return '-';
  }

  const parsed = dayjs(value);
  if (!parsed.isValid()) {
    return '-';
  }

  const withTime =
    typeof options === 'boolean' ? options : Boolean(options?.withTime);

  return parsed.format(withTime ? 'DD-MMM-YYYY, hh:mm A' : 'DD-MMM-YYYY');
}
