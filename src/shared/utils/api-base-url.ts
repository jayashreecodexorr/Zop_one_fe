import { ENV } from '../constants/env.constants';

const ABSOLUTE = /^https?:\/\//i;

/**
 * The API base with its host, for docs and copy buttons; no host is written in code. A relative
 * NEXT_PUBLIC_API_URL (the mock's /api/v1) gets the page's origin; on the server it stays as it is.
 */
export const apiBaseUrl = (): string =>
  ABSOLUTE.test(ENV.API_URL) || typeof window === 'undefined'
    ? ENV.API_URL
    : `${window.location.origin}${ENV.API_URL}`;
