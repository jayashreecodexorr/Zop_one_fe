import type { DocStatus, PartnerEndpointDoc } from './partner-api.types';

const INDENT = 2;
const json = (value: unknown): string => JSON.stringify(value, null, INDENT);

const OK: DocStatus = { code: '200', label: 'OK', tone: 'success' };
const INVALID: DocStatus = { code: '400', label: 'Not valid', tone: 'danger' };
const NO_KEY: DocStatus = { code: '401', label: 'Key wrong', tone: 'danger' };
const TOO_LARGE: DocStatus = { code: '413', label: 'Over 100 KB', tone: 'danger' };
/** Every endpoint answers the same way: 200 when saved, whether it was new or already there. */
const STATUSES = [OK, INVALID, NO_KEY, TOO_LARGE];

/** Every endpoint takes any JSON: known fields are found by name, the rest is kept. */
const ANY_JSON =
  'Any JSON up to 100 KB, with your own field names. Fields the CRM knows are found by name; every other field is saved as Extra Details, and the whole body is kept in the Activity log.';

/**
 * What the partner sends. The key belongs to one dealership with one location, so no endpoint
 * asks for a location: everything lands in that dealership.
 */
export const PARTNER_DOCS: readonly PartnerEndpointDoc[] = [
  {
    method: 'POST',
    path: '/partner/leads',
    summary: 'Send a new lead, any JSON',
    description: `Sends one lead, as JSON or ADF XML (Content-Type: application/xml). ${ANY_JSON} A phone or an email is required. isDuplicate is true when the same lead or customer already has a lead, and no second lead is made.`,
    statuses: STATUSES,
    response: json({ success: true, data: { lead_id: 'lead_7Pz2', is_duplicate: false } }),
  },
  {
    method: 'POST',
    path: '/partner/customers',
    summary: 'Send a customer, any JSON',
    description: `Sends one customer. ${ANY_JSON} A phone or an email is required. A customer that is already saved is updated (isDuplicate true), otherwise a new one is made.`,
    statuses: STATUSES,
    response: json({ success: true, data: { customer_id: 'cus_4Hd8', is_duplicate: false } }),
  },
  {
    method: 'POST',
    path: '/partner/inventory',
    summary: 'Send vehicles: new, changed or sold, any JSON',
    description: `Sends up to 500 vehicles in one list. ${ANY_JSON} Each one is matched by stock number or VIN.`,
    statuses: STATUSES,
    response: json({ success: true, data: { created: 1, updated: 0, sold: 0, skipped: 0 } }),
  },
  {
    method: 'POST',
    path: '/partner/deals',
    summary: 'Send a deal or a change of its stage, any JSON',
    description: `Sends a deal or a change of its stage. ${ANY_JSON} The same deal sent again is updated. The lead is found by its id, or by the phone or email of the customer.`,
    statuses: STATUSES,
    response: json({ success: true, data: { deal_id: 'deal_3Kw9', stage: 'delivered' } }),
  },
];
