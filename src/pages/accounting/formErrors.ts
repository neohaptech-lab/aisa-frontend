import type { FormInstance } from 'antd';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';

export const MONEY_PATTERN = /^-?\d{1,12}(\.\d{1,2})?$/;
export const POSITIVE_MONEY_NON_ZERO_CHECK = /^-?0+(\.0+)?$/;
export const PERCENT_100_PATTERN = /^\d{1,3}(\.\d{1,2})?$/;
export const ACCOUNT_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\-./]*$/;

export function toOptionalText(value: string | undefined | null): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export function validateMoneyString(
  value: string | undefined,
  options?: { allowZero?: boolean; allowNegative?: boolean },
): Promise<void> {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return Promise.resolve();
  }
  if (!MONEY_PATTERN.test(trimmed)) {
    return Promise.reject(
      new Error('Enter a valid amount with up to 2 decimal places'),
    );
  }
  if (!options?.allowNegative && trimmed.startsWith('-')) {
    return Promise.reject(new Error('Amount cannot be negative'));
  }
  if (!options?.allowZero && POSITIVE_MONEY_NON_ZERO_CHECK.test(trimmed)) {
    return Promise.reject(new Error('Amount must be greater than zero'));
  }
  return Promise.resolve();
}

/**
 * Maps `error.fields` from an API error response onto Ant Design Form fields,
 * returning an unmapped error summary string (or null when all errors mapped
 * cleanly to visible form fields).
 */
export function applyFormApiErrors<TValues extends object>(
  form: FormInstance<TValues>,
  error: unknown,
  allowedFields: readonly (keyof TValues & string)[],
  fieldAliases?: Readonly<Record<string, keyof TValues & string>>,
): string | null {
  const parsed = parseApiError(error);
  const rawFields = parseApiFieldErrors(error);
  const allowedSet = new Set<string>(allowedFields);

  const grouped = new Map<keyof TValues & string, string[]>();
  const unmappedMessages: string[] = [];

  for (const [key, messages] of Object.entries(rawFields)) {
    const mappedField =
      fieldAliases && key in fieldAliases
        ? fieldAliases[key]
        : allowedSet.has(key)
          ? (key as keyof TValues & string)
          : undefined;

    if (mappedField) {
      const existing = grouped.get(mappedField) ?? [];
      existing.push(...messages);
      grouped.set(mappedField, existing);
    } else {
      unmappedMessages.push(...messages);
    }
  }

  if (grouped.size > 0) {
    form.setFields(
      Array.from(grouped.entries()).map(([name, errors]) => ({
        name: name as never,
        errors,
      })),
    );
  }

  if (grouped.size === 0 || unmappedMessages.length > 0) {
    return unmappedMessages.length > 0
      ? `${parsed.message} (${unmappedMessages.join('; ')})`
      : parsed.message;
  }

  return null;
}
