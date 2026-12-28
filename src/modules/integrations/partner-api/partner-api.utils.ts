import { formatAgo } from '@/shared/utils/format-date';
import type { Tone } from '@/shared/types/common.types';
import { apiBaseUrl } from '@/shared/utils/api-base-url';
import { PARTNER_TEXT } from './partner-api.constants';
import type { ApiKey, ApiRequestLog, HttpMethod } from './partner-api.types';

const SECOND_MS = 1000;
const MINUTE_SECONDS = 60;
const HTTP_BAD_REQUEST = 400;

/** "12 sec ago" below a minute, else as everywhere else in the app. */
export const agoOf = (iso: string): string => {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / SECOND_MS);
  return seconds < MINUTE_SECONDS
    ? `${Math.max(seconds, 1)} ${PARTNER_TEXT.SECONDS_AGO}`
    : formatAgo(iso);
};

/** pk_ab12cd34e5f…b4c8: enough to tell keys apart, never the key. */
export const maskedKey = ({
  prefix,
  last_four: lastFour,
}: Pick<ApiKey, 'prefix' | 'last_four'>): string => `${prefix}…${lastFour}`;

export const isFailed = ({ status_code: statusCode }: ApiRequestLog): boolean =>
  statusCode >= HTTP_BAD_REQUEST;

export const toneOf = (request: ApiRequestLog): Tone => {
  if (isFailed(request)) return 'danger';
  return request.is_duplicate ? 'warning' : 'success';
};

/** A cURL command with a placeholder in place of the key. */
export const curlOf = (
  method: HttpMethod,
  path: string,
  body: string | null,
  contentType = 'application/json',
): string =>
  [
    `curl -X ${method} '${apiBaseUrl()}${path}'`,
    `  -H 'Authorization: Bearer <api key>'`,
    ...(body ? [`  -H 'Content-Type: ${contentType}'`, `  -d '${body}'`] : []),
  ].join(' \\\n');
