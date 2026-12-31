import { http } from 'msw';
import type {
  ContactPreference,
  ContactPreferenceDto,
  Customer,
  CustomerDetail,
  CustomerFilter,
} from '@/modules/customers';
import { contactOf } from '../data/lead-extras.data';
import { can, leadsInView } from '../data/scope.data';
import {
  activityAt,
  apiUrl,
  created,
  failure,
  notFound,
  paginate,
  success,
  TODAY_DATE,
} from '../mock-utils';
import type { IdParams, MockLead } from '../mocks.types';

const CLOSED = new Set(['sold', 'bought_elsewhere', 'junk_lead']);
/** Seeded spread of "customer since": most customers came months before their latest lead. */
const SINCE_SPREAD_MONTHS = 9;

const sinceOf = (lead: MockLead): string => {
  const date = new Date(activityAt(lead));
  date.setMonth(date.getMonth() - (Number(lead.id.replace(/\D/g, '')) % SINCE_SPREAD_MONTHS));
  return date.toISOString();
};

/** The backend stores customers; the mock builds them from the leads, one per email. */
const contactFieldsOf = (lead: MockLead) => {
  const contact = contactOf(lead);
  return {
    ...contact,
    phone: contact.phone ?? '',
    mobile: contact.mobile ?? '',
    email: contact.email ?? '',
  };
};

const customersOf = (leads: MockLead[]): Customer[] => {
  const byEmail = new Map<string, Customer>();
  for (const lead of leads) {
    const at = activityAt(lead);
    const since = sinceOf(lead);
    const isOpen = !CLOSED.has(lead.status_code);
    const saved = byEmail.get(lead.email);
    if (saved) {
      saved.leads_count += 1;
      saved.open_leads_count += Number(isOpen);
      if (at > saved.last_activity_at) saved.last_activity_at = at;
      if (since < saved.created_at) saved.created_at = since;
    } else {
      byEmail.set(lead.email, {
        id: lead.id.replace('lead', 'customer'),
        name: lead.name,
        ...contactFieldsOf(lead),
        leads_count: 1,
        open_leads_count: Number(isOpen),
        last_activity_at: at,
        created_at: since,
      });
    }
  }
  return [...byEmail.values()].sort((first, second) =>
    second.last_activity_at.localeCompare(first.last_activity_at),
  );
};

const MONTH = TODAY_DATE.slice(0, 7);

const FILTERS: Record<CustomerFilter, (customer: Customer) => boolean> = {
  all: () => true,
  open_lead: ({ open_leads_count: openLeadsCount }) => openLeadsCount > 0,
  no_open_lead: ({ open_leads_count: openLeadsCount }) => openLeadsCount === 0,
  new_this_month: ({ created_at: createdAt }) => createdAt.startsWith(MONTH),
};

const SORTS: Record<string, (first: Customer, second: Customer) => number> = {
  name: (first, second) => first.name.localeCompare(second.name),
  since: (first, second) => second.created_at.localeCompare(first.created_at),
};

const isFilter = (value: string): value is CustomerFilter => value in FILTERS;

/** Every change by customer id, newest first. */
const PREFERENCES = new Map<string, ContactPreference[]>();
const PREFERENCES_URL = apiUrl('/customers/:id/contact-preferences');

const isKnown = (request: Request, customerId: string): boolean =>
  customersOf(leadsInView(request)).some(({ id }) => id === customerId);

export const customersHandlers = [
  http.get<IdParams>(PREFERENCES_URL, ({ params, request }) =>
    isKnown(request, params.id) ? success(PREFERENCES.get(params.id) ?? []) : notFound(),
  ),
  http.post<IdParams, ContactPreferenceDto>(PREFERENCES_URL, async ({ params, request }) => {
    if (!isKnown(request, params.id)) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const change = { ...(await request.json()), id: crypto.randomUUID() };
    const next = [change, ...(PREFERENCES.get(params.id) ?? [])].sort((first, second) =>
      second.effective_at.localeCompare(first.effective_at),
    );
    PREFERENCES.set(params.id, next);
    return created(next, 'Contact preference saved');
  }),
  http.get<never>(apiUrl('/customers'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const all = customersOf(leadsInView(request));
    const key = params.get('filter') ?? 'all';
    const sortKey = params.get('sort') ?? 'last_activity';
    // As the backend: an unknown filter or sort is 400
    if (!isFilter(key) || (sortKey !== 'last_activity' && !(sortKey in SORTS))) {
      return failure('VALIDATION_FAILED', 'Unknown filter or sort');
    }
    const filter = key;
    const sort = SORTS[sortKey];
    const shown = all.filter(FILTERS[filter]);
    // Last activity is the order customersOf already gives
    if (sort) shown.sort(sort);
    const counts = Object.fromEntries(
      Object.entries(FILTERS).map(([name, test]) => [name, all.filter(test).length]),
    );
    return success({ ...paginate(shown, params), counts });
  }),
  http.get<IdParams>(apiUrl('/customers/:id'), ({ params, request }) => {
    const leads = leadsInView(request);
    const customer = customersOf(leads).find(({ id }) => id === params.id);
    if (!customer) return notFound();
    const detail: CustomerDetail = {
      ...customer,
      leads: leads
        .filter(({ email }) => email === customer.email)
        .sort((first, second) => activityAt(second).localeCompare(activityAt(first)))
        .map((lead) => ({
          id: lead.id,
          status_code: lead.status_code,
          journey_stage: lead.journey_stage,
          source_id: lead.source_id,
          vehicle: lead.vehicles[0] ?? null,
          owner: lead.owner,
          created_at: activityAt(lead),
        })),
    };
    return success(detail);
  }),
];
