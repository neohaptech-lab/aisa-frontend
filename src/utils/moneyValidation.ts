const MONEY_REGEX = /^-?\d{1,12}(\.\d{1,2})?$/;

/**
 * Checks whether a decimal money string represents an amount strictly above zero
 * using string inspection only (no floating-point conversion).
 */
export function isPositiveMoney(value: string | null | undefined): boolean {
  const trimmed = value?.trim() ?? '';
  if (!trimmed || trimmed.startsWith('-')) {
    return false;
  }
  return MONEY_REGEX.test(trimmed) && /[1-9]/.test(trimmed);
}

/**
 * Ant Design Form validator for required positive money fields.
 */
export async function validatePositiveMoney(
  value: string | undefined,
): Promise<void> {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return;
  }
  if (!isPositiveMoney(trimmed)) {
    throw new Error('Enter an amount above 0 with up to 2 decimal places');
  }
}
