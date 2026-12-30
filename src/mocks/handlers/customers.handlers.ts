import { http } from 'msw';
import type { Customer, CustomerDetail, CustomerFilter } from '@/modules/customers';
import { leadsInView } from '../data/scope.data';
import {
  activityAt,
  apiUrl,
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
        first_name: lead.name.split(' ')[0] ?? '',
        last_name: lead.name.split(' ').slice(1).join(' '),
        mobile: '',
        preferred_channel: null,
        language_code: null,
        email_opt_out: false,
        sms_opt_out: false,
        row_version: 1,
        phone: lead.phone,
        email: lead.email,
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

export const customersHandlers = [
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
