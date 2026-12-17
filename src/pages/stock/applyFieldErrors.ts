import { parseApiError, parseApiFieldErrors } from '../../api/errors';

type NamePath = (string | number)[];

function toNamePath(key: string): NamePath {
  return key
    .split(/[.[\]]+/)
    .filter(Boolean)
    .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
}

/**
 * Puts API field errors next to their form fields. Returns the message to show
 * in an Alert when nothing could be mapped (or some entries were unmapped).
 */
export function applyApiFieldErrors(
  formInstance: object,
  error: unknown,
  knownTopLevel: string[],
): string | null {
  const form = formInstance as {
    setFields: (fields: { name: NamePath; errors: string[] }[]) => void;
  };
  const parsed = parseApiError(error);
  const raw = parseApiFieldErrors(error);
  const updates: { name: NamePath; errors: string[] }[] = [];
  const unmapped: string[] = [];

  for (const [key, messages] of Object.entries(raw)) {
    const path = toNamePath(key);
    if (path.length > 0 && knownTopLevel.includes(String(path[0]))) {
      updates.push({ name: path, errors: messages });
    } else {
      unmapped.push(...messages);
    }
  }

  if (updates.length > 0) {
    form.setFields(updates);
  }
  if (updates.length === 0 || unmapped.length > 0) {
    return unmapped.length > 0
      ? `${parsed.message} (${unmapped.join('; ')})`
      : parsed.message;
  }
  return null;
}
