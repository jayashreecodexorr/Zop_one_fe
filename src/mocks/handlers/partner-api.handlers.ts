import { http } from 'msw';
import type {
  ApiKey,
  ApiRequestDetail,
  ApiRequestLog,
  CreateApiKeyDto,
  CreatedApiKey,
  RequestOutcome,
  PartnerApiDto,
} from '@/modules/integrations';
import { localDateTime } from '@/shared/utils/format-date';
import { INTEGRATIONS } from '../data/integrations.data';
import { API_KEYS, API_REQUESTS, daysFromNow, REVOKED_KEYS, STATS } from '../data/partner-api.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, paginate, success } from '../mock-utils';
import type { IdParams, MockApiKey } from '../mocks.types';

const BASE = '/integrations/partner-api';
/** New keys are made here, outside BASE. */
const GENERATE_KEY = '/integrations/generate-key';
const PREFIX_LENGTH = 14;
const LAST_FOUR = 4;
const NAME_MAX = 80;
const GRACE_DAYS = 1;
const EXPIRY_DAYS: readonly (number | null)[] = [null, 90, 365];
const SCOPES: readonly string[] = ['leads', 'customers', 'inventory', 'deals'];
const HTTP_BAD_REQUEST = 400;

const partnerOf = () => INTEGRATIONS.find(({ key }) => key === 'partner_api');

const statusOf = (key: MockApiKey): ApiKey['status'] => {
  if (REVOKED_KEYS.has(key.id)) return 'revoked';
  if (key.expires_at && new Date(key.expires_at).getTime() < Date.now()) return 'expired';
  return 'active';
};

const toApiKey = (key: MockApiKey): ApiKey => ({ ...key, status: statusOf(key) });

const isUsable = (key: MockApiKey): boolean => statusOf(key) === 'active';

/** Working keys first, newest first; revoked and expired ones last. */
const sortedKeys = (): ApiKey[] =>
  [...API_KEYS]
    .sort(
      (first, second) =>
        Number(isUsable(second)) - Number(isUsable(first)) ||
        second.created_at.localeCompare(first.created_at),
    )
    .map(toApiKey);

/** Only the prefix and the last 4 are kept, as the backend keeps only a hash. */
const makeKey = (base: Omit<MockApiKey, 'id' | 'prefix' | 'last_four'>): CreatedApiKey => {
  const secret = `pk_${crypto.randomUUID().replaceAll('-', '')}${crypto.randomUUID().slice(0, 8)}`;
  const stored: MockApiKey = {
    ...base,
    id: `key_${crypto.randomUUID().slice(0, 8)}`,
    prefix: secret.slice(0, PREFIX_LENGTH),
    last_four: secret.slice(-LAST_FOUR),
  };
  API_KEYS.push(stored);
  return { ...toApiKey(stored), key: secret };
};

/** The list sends no headers or bodies; the detail does. */
const toLog = (row: ApiRequestDetail): ApiRequestLog => ({
  id: row.id,
  at: row.at,
  method: row.method,
  path: row.path,
  status_code: row.status_code,
  is_duplicate: row.is_duplicate,
  result: row.result,
  key_last_four: row.key_last_four,
  duration_ms: row.duration_ms,
});

const dayOf = (iso: string): string => localDateTime(new Date(iso)).slice(0, 10);

export const partnerApiHandlers = [
  http.get<never>(apiUrl(BASE), () => success({ is_enabled: partnerOf()?.is_enabled ?? false })),
  // Off: the keys stay, but every request of ZOP gets 403
  http.patch<never, PartnerApiDto>(apiUrl(BASE), async ({ request }) => {
    const zop = partnerOf();
    if (!zop) return notFound();
    const { is_enabled: isEnabled } = await request.json();
    Object.assign(zop, {
      is_enabled: isEnabled,
      status: isEnabled ? 'connected' : 'not_connected',
    });
    return success(
      { is_enabled: isEnabled },
      isEnabled ? 'ZOP DMS turned on' : 'ZOP DMS turned off',
    );
  }),
  http.get<never>(apiUrl(`${BASE}/keys`), () => success(sortedKeys())),
  http.post<never, CreateApiKeyDto>(apiUrl(GENERATE_KEY), async ({ request }) => {
    const dto = await request.json();
    const name = dto.name.trim();
    if (
      !name ||
      name.length > NAME_MAX ||
      dto.scopes.length === 0 ||
      dto.scopes.some((scope) => !SCOPES.includes(scope)) ||
      !EXPIRY_DAYS.includes(dto.expires_in_days)
    ) {
      return failure('VALIDATION_FAILED');
    }
    const { id, name: userName, role_name: roleName } = crmUserOf(request);
    const key = makeKey({
      name,
      scopes: dto.scopes,
      created_at: new Date().toISOString(),
      created_by: { id, name: userName, title: roleName },
      last_used_at: null,
      expires_at: dto.expires_in_days === null ? null : daysFromNow(dto.expires_in_days),
    });
    return created(key, 'API key created');
  }),
  // The old key works one more day, so ZOP can change keys without missing requests
  http.post<IdParams>(apiUrl(`${BASE}/keys/:id/rotate`), ({ params, request }) => {
    const old = API_KEYS.find(({ id }) => id === params.id);
    if (!old) return notFound();
    if (!isUsable(old)) return failure('INVALID_STATE', 'Only a working key can be rotated');
    const life = old.expires_at
      ? new Date(old.expires_at).getTime() - new Date(old.created_at).getTime()
      : null;
    const { id, name, role_name: roleName } = crmUserOf(request);
    const now = new Date();
    const key = makeKey({
      ...old,
      created_at: now.toISOString(),
      created_by: { id, name, title: roleName },
      last_used_at: null,
      expires_at: life === null ? null : new Date(now.getTime() + life).toISOString(),
    });
    old.expires_at = daysFromNow(GRACE_DAYS);
    return created(key, 'API key rotated');
  }),
  http.post<IdParams>(apiUrl(`${BASE}/keys/:id/revoke`), ({ params }) => {
    const key = API_KEYS.find(({ id }) => id === params.id);
    if (!key) return notFound();
    if (REVOKED_KEYS.has(key.id)) return failure('INVALID_STATE', 'The key is already revoked');
    REVOKED_KEYS.add(key.id);
    return success(toApiKey(key), 'API key revoked');
  }),
  http.get<never>(apiUrl(`${BASE}/stats`), () =>
    success({ ...STATS, last_request_at: API_REQUESTS[0]?.at ?? null }),
  ),
  http.get<never>(apiUrl(`${BASE}/requests`), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const status = params.get('status');
    const path = params.get('path');
    const lastFour = API_KEYS.find(({ id }) => id === params.get('key_id'))?.last_four;
    const from = params.get('from');
    const to = params.get('to');
    const search = params.get('search')?.toLowerCase();
    const outcomeOf = (code: number): RequestOutcome =>
      code >= HTTP_BAD_REQUEST ? 'failed' : 'success';
    const rows = API_REQUESTS.filter(
      (row) =>
        (!status || outcomeOf(row.status_code) === status) &&
        (!path || row.path === path) &&
        (!params.get('key_id') || row.key_last_four === lastFour) &&
        (!from || dayOf(row.at) >= from) &&
        (!to || dayOf(row.at) <= to) &&
        (!search ||
          `${row.path} ${row.result} ${row.key_last_four}`.toLowerCase().includes(search)),
    ).map(toLog);
    return success(paginate(rows, params));
  }),
  http.get<IdParams>(apiUrl(`${BASE}/requests/:id`), ({ params }) => {
    const row = API_REQUESTS.find(({ id }) => id === params.id);
    if (!row) return notFound();
    return success(row);
  }),
];
