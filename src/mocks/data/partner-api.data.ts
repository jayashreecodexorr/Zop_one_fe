import type { ApiRequestDetail, PartnerStats } from '@/modules/integrations';
import type { MockApiKey, MockRequestTemplate } from '../mocks.types';
import { USERS } from './users.data';

const SECOND_MS = 1000;
const DAY_MS = 24 * 60 * 60 * SECOND_MS;
const INDENT = 2;

const secondsAgo = (seconds: number): string =>
  new Date(Date.now() - seconds * SECOND_MS).toISOString();

export const daysFromNow = (days: number): string =>
  new Date(Date.now() + days * DAY_MS).toISOString();

/** The production key, a second one for website forms and one revoked after a leak test. */
export const API_KEYS: MockApiKey[] = [
  {
    id: 'key_zop_1',
    name: 'ZOP DMS production',
    prefix: 'pk_ab12cd34e5f',
    last_four: 'b4c8',
    scopes: ['leads', 'inventory', 'deals'],
    created_at: daysFromNow(-20),
    created_by: USERS.harpreet,
    last_used_at: secondsAgo(12),
    expires_at: null,
  },
  {
    id: 'key_forms_1',
    name: 'ZOP website forms',
    prefix: 'pk_9f3e2a7c1d4',
    last_four: 'd210',
    scopes: ['leads', 'customers', 'inventory', 'deals'],
    created_at: daysFromNow(-30),
    created_by: USERS.harpreet,
    last_used_at: daysFromNow(-2),
    expires_at: daysFromNow(60),
  },
  {
    id: 'key_old_1',
    name: 'Old ZOP key',
    prefix: 'pk_77c1f05d8a2',
    last_four: '0a9e',
    scopes: ['leads', 'inventory'],
    created_at: daysFromNow(-90),
    created_by: USERS.harpreet,
    last_used_at: daysFromNow(-21),
    expires_at: null,
  },
];

/** Ids of revoked keys; the old key was revoked three weeks ago. */
export const REVOKED_KEYS = new Set(['key_old_1']);

/** Numbers of the backend's counters; the demo keeps them fixed. */
export const STATS: Omit<PartnerStats, 'last_request_at'> = {
  requests_today: 1284,
  success_rate: 99.2,
  failed_count: 10,
};

const LEAD = {
  external_id: 'ZOP-L-10482',
  first_name: 'Jordan',
  last_name: 'Lee',
  phone: '+1 (416) 555-0123',
};
/** A form with its own field names: name and phone are found by alias, the rest become extra details. */
const WEBSITE_FORM = {
  full_name: 'Aisha Khan',
  mobile_no: '+1 (647) 555-0188',
  utm_source: 'google',
  preferred_contact_time: 'Evenings after 6 pm',
  trade_in: { vehicle: '2017 Mazda 3', mileage: 98000 },
};
const CUSTOMER = { ...LEAD, external_id: 'ZOP-C-20871' };
const INVENTORY = {
  vehicles: [
    {
      stock_number: 'C1045',
      vin: '2HGFE2F59RH512345',
      advertised_price: 28990,
      availability: 'in_stock',
    },
  ],
};
const DEAL = {
  external_id: 'ZOP-D-10482',
  lead_id: 'lead_7Pz2',
  stock_number: 'C1045',
  stage: 'delivered',
};
const fail = (code: string, details: string) => ({
  success: false,
  error: { code, message: 'Invalid input', details },
});

/** ADF XML goes to the same leads endpoint, with Content-Type application/xml. */
const ADF_BODY =
  '<?xml version="1.0"?>\n<adf><prospect><id source="ZOP">ZOP-L-10483</id></prospect></adf>';

const TEMPLATES: readonly [MockRequestTemplate, ...MockRequestTemplate[]] = [
  [
    'POST',
    '/partner/inventory',
    200,
    false,
    '38 vehicles: 3 new, 5 updated, 2 sold',
    INVENTORY,
    { success: true, data: { created: 3, updated: 5, sold: 2, skipped: 28 } },
  ],
  [
    'POST',
    '/partner/leads',
    200,
    false,
    'Lead created: Jordan Lee',
    LEAD,
    { success: true, data: { lead_id: 'lead_7Pz2', is_duplicate: false } },
  ],
  [
    'POST',
    '/partner/leads',
    200,
    false,
    'Lead created: Aisha Khan, 4 extra details',
    WEBSITE_FORM,
    { success: true, data: { lead_id: 'lead_7Pz3', is_duplicate: false } },
  ],
  [
    'POST',
    '/partner/deals',
    200,
    false,
    'Deal ZOP-D-10482 delivered',
    DEAL,
    { success: true, data: { deal_id: 'deal_3Kw9', stage: 'delivered' } },
  ],
  [
    'POST',
    '/partner/leads',
    200,
    true,
    'Duplicate: lead ZOP-L-10480 already exists',
    LEAD,
    { success: true, data: { lead_id: 'lead_7Pz0', is_duplicate: true } },
  ],
  [
    'POST',
    '/partner/customers',
    200,
    true,
    'Customer updated: Jordan Lee',
    CUSTOMER,
    { success: true, data: { customer_id: 'cus_4Hd8', is_duplicate: true } },
  ],
  [
    'POST',
    '/partner/leads',
    400,
    false,
    'phone or email is required',
    { ...LEAD, phone: '' },
    fail('VALIDATION_FAILED', 'phone or email is required'),
  ],
  [
    'POST',
    '/partner/leads',
    200,
    false,
    'Lead created from ADF: Priya Shah',
    ADF_BODY,
    { success: true, data: { lead_id: 'lead_7Pz5', is_duplicate: false } },
  ],
  [
    'POST',
    '/partner/inventory',
    400,
    false,
    'vehicles[4].vin must be 17 characters',
    INVENTORY,
    fail('VALIDATION_FAILED', 'vehicles[4].vin must be 17 characters'),
  ],
];

const LOG_SIZE = 64;
const STEP_SECONDS = 247;
const LIVE_KEY = API_KEYS[0];
const FORMS_KEY = API_KEYS[1];
const OLD_KEY = API_KEYS[2];

/** Newest first; every 9th one is the website forms key and every 23rd the revoked key. */
export const API_REQUESTS: ApiRequestDetail[] = Array.from({ length: LOG_SIZE }, (_, index) => {
  const [method, path, statusCode, isDuplicate, result, body, response] =
    TEMPLATES[index % TEMPLATES.length] ?? TEMPLATES[0];
  const isRevoked = index % 23 === 22;
  const key = (isRevoked ? OLD_KEY : index % 9 === 8 ? FORMS_KEY : LIVE_KEY) ?? API_KEYS[0];
  const isAdf = typeof body === 'string';
  return {
    id: `req_${String(LOG_SIZE - index).padStart(4, '0')}`,
    at: secondsAgo(12 + index * STEP_SECONDS),
    method,
    path,
    status_code: isRevoked ? 401 : statusCode,
    is_duplicate: isDuplicate,
    result: isRevoked ? 'The API key was revoked' : result,
    key_last_four: key?.last_four ?? '',
    duration_ms: 40 + ((index * 37) % 180),
    headers: {
      Authorization: `Bearer ${key?.prefix ?? ''}…${key?.last_four ?? ''}`,
      'Content-Type': isAdf ? 'application/xml' : 'application/json',
      'Idempotency-Key': `req-${10400 + index}`,
      'User-Agent': 'ZOP-DMS/4.2',
    },
    request_body: typeof body === 'string' ? body : JSON.stringify(body, null, INDENT),
    response_body: JSON.stringify(
      isRevoked
        ? { success: false, error: { code: 'AUTH_INVALID', message: 'The API key was revoked' } }
        : response,
      null,
      INDENT,
    ),
  };
});
