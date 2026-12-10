/** Decimal money string with 2 decimal places, e.g. `"1250.00"`. */
export type MoneyString = string;

/** Decimal quantity or percentage string, e.g. `"3.00"`, `"12.50"`. */
export type QuantityString = string;

/** Date string formatted as `YYYY-MM-DD`. */
export type DateString = string;

/** ISO 8601 timestamp string. */
export type DateTimeString = string;

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface ListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
  from?: DateString;
  to?: DateString;
}

export interface Ref {
  id: number;
  code: string;
  name: string;
}

export interface UserRef {
  id: number;
  full_name: string;
}

export interface WarningOut {
  code: string;
  message: string;
  line?: number | null;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  fields: Record<string, string>;
}

export interface ApiErrorResponse {
  error: ApiErrorDetail;
}

export interface CleanApiError {
  status: number | null;
  code: string;
  message: string;
  fields: Record<string, string>;
}
