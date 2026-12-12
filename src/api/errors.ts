import axios from 'axios';
import type { ApiErrorResponse, CleanApiError } from './types';

function extractFieldErrorLists(value: unknown): Record<string, string[]> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }

  const result: Record<string, string[]> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string') {
      if (entry) {
        result[key] = [entry];
      }
    } else if (Array.isArray(entry)) {
      const messages = entry.filter(
        (item): item is string => typeof item === 'string' && item.length > 0,
      );
      if (messages.length > 0) {
        result[key] = messages;
      }
    }
  }
  return result;
}

function flattenFieldErrorLists(
  fieldLists: Record<string, string[]>,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, messages] of Object.entries(fieldLists)) {
    result[key] = messages.join(' ');
  }
  return result;
}

/**
 * Extracts raw per-field error message arrays from an Axios API error,
 * supporting both single-string and string-array values in `error.fields`.
 */
export function parseApiFieldErrors(error: unknown): Record<string, string[]> {
  if (!axios.isAxiosError(error) || !error.response) {
    return {};
  }

  const payload = error.response.data as Partial<ApiErrorResponse> | undefined;
  if (!payload || typeof payload.error !== 'object' || payload.error === null) {
    return {};
  }

  return extractFieldErrorLists(payload.error.fields);
}

/**
 * Extracts a normalized `{ status, code, message, fields }` error object from
 * any thrown Axios or unknown error. Returns `NETWORK_ERROR` when no server
 * response was received.
 */
export function parseApiError(error: unknown): CleanApiError {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return {
        status: null,
        code: 'NETWORK_ERROR',
        message:
          'Unable to reach the server. Please check your internet connection or try again in a moment.',
        fields: {},
      };
    }

    const { status, data } = error.response;
    const payload = data as Partial<ApiErrorResponse> | undefined;

    if (payload && typeof payload.error === 'object' && payload.error !== null) {
      const { code, message, fields } = payload.error;
      return {
        status,
        code: typeof code === 'string' && code ? code : `HTTP_${status}`,
        message:
          typeof message === 'string' && message
            ? message
            : 'An unexpected error occurred.',
        fields: flattenFieldErrorLists(extractFieldErrorLists(fields)),
      };
    }

    return {
      status,
      code: `HTTP_${status}`,
      message: error.message || 'Request failed.',
      fields: {},
    };
  }

  return {
    status: null,
    code: 'UNKNOWN_ERROR',
    message:
      error instanceof Error ? error.message : 'An unexpected error occurred.',
    fields: {},
  };
}
