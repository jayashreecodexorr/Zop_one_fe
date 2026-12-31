import { http } from 'msw';
import type { CreateLeadDto, LeadSortKey, LeadStats } from '@/modules/leads';
import { vehicleName } from '@/modules/inventory';
import { localDateTime } from '@/shared/utils/format-date';
import { demoJourneyOf, stepIndex } from '../data/journey.data';
import { changeFields, contactOf, CONTACTS } from '../data/lead-extras.data';
import { dealError } from '../data/lead-flow.data';
import { createdLogOf } from '../data/lead-log.data';
import { NOTES } from '../data/lead-notes.data';
import { setTypedDealInfo } from '../data/lead-profile.data';
import { LEADS } from '../data/leads.data';
import { leadsInView, locationIdsInView } from '../data/scope.data';
import { crmUserOf, USERS } from '../data/users.data';
import { INVENTORY } from '../data/vehicles.data';
import { apiUrl, created, failure, paginate, success, TODAY_DATE } from '../mock-utils';
import type { MockLead } from '../mocks.types';
import { buildNewLead, hasBadVehicle, ownerOf, vehicleNamesOf } from './leads.handlers';

/** The seeded appointments are on the demo day; the ones booked in the demo on the real day. */
const hasAppointmentToday = (lead: MockLead): boolean =>
  [TODAY_DATE, localDateTime(new Date()).slice(0, 10)].some(
    (day) => lead.appointment?.starts_at.startsWith(day) ?? false,
  );

const isInTab = (lead: MockLead, tab: string | null, userId: string): boolean => {
  switch (tab) {
    case 'mine':
      return lead.owner?.id === userId;
    case 'unread':
      return lead.is_unread;
    case 'appointments_today':
      return hasAppointmentToday(lead);
    case 'in_showroom':
      return lead.is_in_showroom;
    case 'be_back':
      return lead.is_be_back;
    default:
      return true;
  }
};

const isMatch = (lead: MockLead, params: URLSearchParams): boolean => {
  // ?inventory_vehicle_id= keeps the leads that want this vehicle, from the inventory's Leads count
  const vehicleId = params.get('inventory_vehicle_id');
  const wanted = INVENTORY.find(({ id }) => id === vehicleId);
  if (vehicleId && !(wanted && lead.vehicles.includes(vehicleName(wanted)))) return false;
  const values: Record<string, string | null> = {
    status_code: lead.status_code,
    owner: lead.owner?.id ?? null,
    source_id: lead.source_id,
    purchase_type: lead.purchase_type,
    journey: lead.journey_stage,
    follow_up: lead.follow_up,
  };
  return Object.entries(values).every(
    ([key, value]) => !params.has(key) || params.get(key) === value,
  );
};

const SORT_VALUES: Readonly<Record<LeadSortKey, (lead: MockLead) => string>> = {
  name: ({ name }) => name,
  owner: ({ owner }) => owner?.name ?? '',
  journey: ({ journey_stage: stage }) => String(stepIndex(stage)),
};

const sortLeads = (leads: MockLead[], sort: string | null): MockLead[] => {
  const key = sort?.replace('-', '');
  if (key !== 'name' && key !== 'owner' && key !== 'journey') return leads;
  const valueOf = SORT_VALUES[key];
  const direction = sort?.startsWith('-') ? -1 : 1;
  return [...leads].sort((a, b) => direction * valueOf(a).localeCompare(valueOf(b)));
};

const listItemOf = (lead: MockLead) => ({ ...lead, journey: demoJourneyOf(lead) });

/** The last 10 digits, so +1 (416) 555-0199 and 4165550199 are the same number. */
const digitsOf = (phone: string): string => phone.replace(/\D/g, '').slice(-10);

const isSamePerson = (lead: MockLead, phone: string, email: string): boolean =>
  (phone !== '' && digitsOf(lead.phone) === phone) ||
  (email !== '' && lead.email.toLowerCase() === email);

const countStats = (leads: MockLead[], userId: string): LeadStats => ({
  total: leads.length,
  mine: leads.filter((lead) => lead.owner?.id === userId).length,
  unread: leads.filter((lead) => lead.is_unread).length,
  untouched: leads.filter((lead) => lead.is_untouched).length,
  appointments_today: leads.filter(hasAppointmentToday).length,
  in_showroom: leads.filter((lead) => lead.is_in_showroom).length,
  be_back: leads.filter((lead) => lead.is_be_back).length,
  sold_month_to_date: leads.filter((lead) => lead.status_code === 'sold').length,
  owners: Object.values(USERS),
});

/** Saves what the short MockLead has no place for. */
const saveForm = (lead: MockLead, dto: CreateLeadDto, request: Request): void => {
  lead.status_code = dto.status_code;
  lead.bdc = dto.bdc_ids.flatMap((id) => ownerOf(id) ?? []);
  setTypedDealInfo(lead, dto.profile, dto.trade_in, true);
  changeFields(lead, dto);
  CONTACTS.set(lead.id.replace('lead', 'customer'), {
    ...contactOf(lead),
    first_name: dto.first_name,
    last_name: dto.last_name,
    mobile: dto.mobile || null,
    preferred_channel: dto.preferred_channel,
    language_code: dto.language_code,
    email_opt_out: dto.email_opt_out,
    sms_opt_out: dto.sms_opt_out,
  });
  if (!dto.note.trim()) return;
  const user = crmUserOf(request);
  NOTES.push({
    id: `note-${crypto.randomUUID()}`,
    lead_id: lead.id,
    authorId: user.id,
    author: user.name,
    body: dto.note.trim(),
    is_pinned: true,
    at: localDateTime(new Date()),
  });
};

/** The list, the counts and new leads of the static demo; with a backend these are its own. */
export const staticLeadsHandlers = [
  http.get(apiUrl('/leads'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const user = crmUserOf(request);
    // Junk leads are hidden unless the status filter asks for them
    const showsJunk = params.get('status_code') === 'junk_lead';
    const leads = leadsInView(request).filter(
      (lead) =>
        (showsJunk || lead.status_code !== 'junk_lead') &&
        isInTab(lead, params.get('tab'), user.id) &&
        isMatch(lead, params),
    );
    const page = paginate(sortLeads(leads, params.get('sort')), params);
    return success({ ...page, items: page.items.map(listItemOf) });
  }),
  http.get(apiUrl('/leads/stats'), ({ request }) =>
    success(countStats(leadsInView(request), crmUserOf(request).id)),
  ),
  http.post<never, CreateLeadDto>(apiUrl('/leads'), async ({ request }) => {
    const dto = await request.json();
    const error = dealError(dto.profile, dto.trade_in);
    if (!dto.first_name.trim() || (!dto.phone.trim() && !dto.email.trim())) {
      return failure('VALIDATION_FAILED');
    }
    if (error || hasBadVehicle(dto.vehicles)) return failure('VALIDATION_FAILED', error);
    // A user with one location needs no choice; with several the lead must name one
    const allowed = locationIdsInView(request);
    const only = allowed.length === 1 ? allowed[0] : undefined;
    const locationId = allowed.includes(dto.store_id) ? dto.store_id : only;
    if (!locationId) return failure('VALIDATION_FAILED', 'Choose the location of the lead');
    const lead = buildNewLead(
      { ...dto, is_in_showroom: false },
      ownerOf(dto.owner_id),
      vehicleNamesOf(dto.vehicles),
      locationId,
    );
    // The backend adds the lead to a saved customer with the same phone or email
    const isExistingCustomer = LEADS.some((item) =>
      isSamePerson(item, digitsOf(dto.phone), dto.email.trim().toLowerCase()),
    );
    lead.log = createdLogOf(crmUserOf(request).name);
    LEADS.unshift(lead);
    saveForm(lead, dto, request);
    return created(
      { ...listItemOf(lead), is_existing_customer: isExistingCustomer },
      'Created successfully',
    );
  }),
];
