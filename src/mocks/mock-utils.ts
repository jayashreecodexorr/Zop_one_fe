import { HttpResponse } from 'msw';
import { ENV } from '@/shared/constants/env.constants';
import type { ApiError, ApiErrorCode, ApiSuccess } from '@/shared/types/api.types';
import type { PaginatedList } from '@/shared/types/pagination.types';
import type { ApiErrorInfo, MockLead } from './mocks.types';

const HTTP_CREATED = 201;

/** Status and fixed message of every error code, as zopone_be sends them. */
const API_ERRORS: Readonly<Record<ApiErrorCode, ApiErrorInfo>> = {
  VALIDATION_FAILED: { status: 400, message: 'Invalid input' },
  INVALID_CREDENTIALS: { status: 401, message: 'Invalid email or password' },
  ACCOUNT_INACTIVE: {
    status: 403,
    message: 'Your account is not active. Please contact your administrator',
  },
  AUTH_INVALID: { status: 401, message: 'Unauthorized. Please log in' },
  SESSION_ENDED: { status: 401, message: 'Your session has ended. Please sign in again' },
  TOKEN_EXPIRED: { status: 401, message: 'Session expired. Please log in again' },
  FORBIDDEN: { status: 403, message: 'You do not have permission to perform this action' },
  NOT_FOUND: { status: 404, message: 'Record not found' },
  OTP_INVALID: { status: 400, message: 'Invalid OTP' },
  OTP_EXPIRED: { status: 422, message: 'OTP expired. Please request a new one' },
  LINK_EXPIRED: { status: 422, message: 'This link is invalid or has expired' },
  ALREADY_EXISTS: { status: 409, message: 'Record already exists' },
  INTERNAL_ERROR: { status: 500, message: 'Something went wrong. Please try again later' },
  // New codes, listed in CONVENTIONS.md for the backend
  INVALID_STATE: { status: 409, message: 'This action is not possible right now' },
  TENANT_SUSPENDED: {
    status: 403,
    message: 'Your dealership is deactivated. Please contact support',
  },
  INVITE_USED: { status: 409, message: 'This invite was already accepted. Please log in' },
  RATE_LIMITED: { status: 429, message: 'Too many requests. Wait a minute and try again' },
  LINK_REAUTH_REQUIRED: { status: 409, message: 'Password changed. Sign in again to switch' },
};

/** Limits of zopone_be (limits.constants.ts). */
const PAGE_SIZE_DEFAULT = 20;
const PAGE_SIZE_MAX = 100;

export const apiUrl = (path: string): string => `${ENV.API_URL}${path}`;

export const success = <T>(data: T, message?: string) =>
  HttpResponse.json<ApiSuccess<T>>({ success: true, data, ...(message && { message }) });

/** The backend answers 201 when a POST creates a record. */
export const created = <T>(data: T, message: string) =>
  HttpResponse.json<ApiSuccess<T>>({ success: true, data, message }, { status: HTTP_CREATED });

/** `details` is one sentence about this case; the message of the code stays the same. */
export const failure = (code: ApiErrorCode, details?: string) => {
  const { status, message } = API_ERRORS[code];
  return HttpResponse.json<ApiError>(
    { success: false, error: { code, message, ...(details && { details }) } },
    { status },
  );
};

export const notFound = () => failure('NOT_FOUND');

/** Page numbers as the backend counts them; a page after the last one is empty. */
export const paginate = <T>(all: T[], params: URLSearchParams): PaginatedList<T> => {
  const asked = Number(params.get('limit') ?? PAGE_SIZE_DEFAULT);
  const limit = Math.min(Math.max(1, asked || PAGE_SIZE_DEFAULT), PAGE_SIZE_MAX);
  const page = Math.max(1, Number(params.get('page') ?? 1) || 1);
  const start = (page - 1) * limit;
  return {
    items: all.slice(start, start + limit),
    page,
    limit,
    total: all.length,
    total_pages: Math.ceil(all.length / limit),
  };
};

/** "Today" in the demo data is December 18, 2026. No time zone, so everyone sees the same time. */
const DEMO_TODAY = 18;

/** The first seeds were written with December 8 as today; they move along with DEMO_TODAY. */
const SEED_TODAY = 8;

const DECEMBER = 11;
const pad2 = (value: number): string => String(value).padStart(2, '0');

/** `days` after today (0 today, -1 yesterday) at `time`; it may fall in another month. */
export const dayFromToday = (days: number, time: string): string => {
  const date = new Date(2026, DECEMBER, DEMO_TODAY + days);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${time}:00`;
};

/** A day of the seeds, written as if today were December 8. */
export const december = (day: number, time: string): string => dayFromToday(day - SEED_TODAY, time);

/** A real day of December 2026, for seeds written with real dates. */
export const decemberDate = (day: number, time: string): string =>
  dayFromToday(day - DEMO_TODAY, time);

/** Today of the demo, as YYYY-MM-DD. */
export const TODAY_DATE = dayFromToday(0, '00:00').slice(0, 10);

/** The last time something happened on a lead; a new lead without activity counts from its creation. */
export const activityAt = (lead: MockLead): string =>
  lead.last_activity?.at ?? lead.created_at ?? new Date().toISOString();
