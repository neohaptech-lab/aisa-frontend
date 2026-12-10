import axios from 'axios';
import type { ApiErrorResponse, CleanApiError } from './types';

function isStringRecord(value: unknown): value is Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  return Object.values(value).every((v) => typeof v === 'string');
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
        fields: isStringRecord(fields) ? fields : {},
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
