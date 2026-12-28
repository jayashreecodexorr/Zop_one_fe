import { http } from 'msw';
import {
  JOURNEY_STEPS,
  type CreateLeadDto,
  type LeadSortKey,
  type LeadStats,
} from '@/modules/leads';
import { vehicleName } from '@/modules/inventory';
import { setTypedDealInfo } from '../data/lead-profile.data';
import { buildLeadDetail, LEADS } from '../data/leads.data';
import { leadsInView, locationIdsInView } from '../data/scope.data';
import { createdLogOf } from '../data/lead-log.data';
import { crmUserOf, USERS } from '../data/users.data';
import { INVENTORY } from '../data/vehicles.data';
import { apiUrl, created, TODAY_DATE, failure, notFound, paginate, success } from '../mock-utils';
import type { UserSummary } from '@/shared/types/user.types';
import { localDateTime } from '@/shared/utils/format-date';
import type { IdParams, MockLead, NewLeadDto } from '../mocks.types';
import { dealError } from '../data/lead-flow.data';

/** The seeded appointments are on the demo day; the ones booked in the demo on the real day. */
const hasAppointmentToday = (lead: MockLead): boolean =>
  [TODAY_DATE, localDateTime(new Date()).slice(0, 10)].some(
    (day) => lead.appointment?.starts_at.startsWith(day) ?? false,
  );

const FIRST_CONTACT = 'First contact';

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
    source: lead.source,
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
  journey: ({ journey_stage: journeyStage }) =>
    String(JOURNEY_STEPS.findIndex(({ value }) => value === journeyStage)),
};

const sortLeads = (leads: MockLead[], sort: string | null): MockLead[] => {
  const key = sort?.replace('-', '');
  if (key !== 'name' && key !== 'owner' && key !== 'journey') return leads;
  const valueOf = SORT_VALUES[key];
  const direction = sort?.startsWith('-') ? -1 : 1;
  return [...leads].sort((a, b) => direction * valueOf(a).localeCompare(valueOf(b)));
};

/** `vehicles` are the names of the vehicles, the primary one first. */
export const buildNewLead = (
  dto: NewLeadDto,
  owner: UserSummary | null,
  vehicles: string[],
  locationId: string,
): MockLead => ({
  store_id: locationId,
  name: `${dto.first_name.trim()} ${dto.last_name.trim()}`.trim(),
  phone: dto.phone.trim(),
  email: dto.email.trim().toLowerCase(),
  contact_channels: ['call', 'email'],
  stage_days: 0,
  is_hot: false,
  lost_reason: null,
  closed_at: null,
  is_on_test_drive: false,
  last_visit: null,
  id: `lead-${LEADS.length + 1}`,
  owner,
  bdc_agent: ownerOf(dto.bdc_agent_id ?? null),
  source: dto.source,
  campaign: dto.campaign.trim() || null,
  status_code: 'open',
  purchase_type: dto.purchase_type,
  journey_stage: dto.journey_stage,
  vehicles,
  appointment: null,
  next_action: {
    type: 'call',
    title: FIRST_CONTACT,
    due_at: localDateTime(new Date()),
    is_overdue: false,
    for_appointment: false,
  },
  last_activity: null,
  created_at: new Date().toISOString(),
  is_unread: false,
  is_untouched: true,
  is_be_back: false,
  is_in_showroom: false,
  log: [],
  follow_up: null,
});

/** The last 10 digits, so +1 (416) 555-0199 and 4165550199 are the same number. */
const digitsOf = (phone: string): string => phone.replace(/\D/g, '').slice(-10);

const isSamePerson = (lead: MockLead, phone: string, email: string): boolean =>
  (phone !== '' && digitsOf(lead.phone) === phone) ||
  (email !== '' && lead.email.toLowerCase() === email);

/** Names of the picked vehicles, the primary one first. */
export const vehicleNamesOf = (vehicles: CreateLeadDto['vehicles']): string[] =>
  [...vehicles]
    .sort((first, second) => Number(second.is_primary) - Number(first.is_primary))
    .map(({ inventory_vehicle_id: vehicleId }) => INVENTORY.find(({ id }) => id === vehicleId))
    .filter((vehicle) => vehicle !== undefined)
    .map(vehicleName);

/** Every vehicle must be in the inventory. */
export const hasBadVehicle = (vehicles: CreateLeadDto['vehicles'] = []): boolean =>
  vehicles.some(
    ({ inventory_vehicle_id: vehicleId }) => !INVENTORY.some(({ id }) => id === vehicleId),
  );

export const ownerOf = (ownerId: string | null): UserSummary | null =>
  Object.values(USERS).find(({ id }) => id === ownerId) ?? null;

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

export const leadsHandlers = [
  http.get(apiUrl('/leads'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const user = crmUserOf(request);
    // Junk leads are hidden unless the status filter asks for them
    const showsJunk = params.get('status_code') === 'junk';
    const leads = leadsInView(request).filter(
      (lead) =>
        (showsJunk || lead.status_code !== 'junk') &&
        isInTab(lead, params.get('tab'), user.id) &&
        isMatch(lead, params),
    );
    return success(paginate(sortLeads(leads, params.get('sort')), params));
  }),
  http.get(apiUrl('/leads/stats'), ({ request }) =>
    success(countStats(leadsInView(request), crmUserOf(request).id)),
  ),
  http.get<IdParams>(apiUrl('/leads/:id'), ({ params, request }) => {
    const lead = LEADS.find(({ id }) => id === params.id);
    return lead ? success(buildLeadDetail(lead, crmUserOf(request).id)) : notFound();
  }),
  http.post<never, CreateLeadDto>(apiUrl('/leads'), async ({ request }) => {
    const dto = await request.json();
    const error = dealError(dto.profile, dto.trade_in);
    if (!dto.first_name.trim() || (!dto.phone.trim() && !dto.email.trim())) {
      return failure('VALIDATION_FAILED');
    }
    if (error || hasBadVehicle(dto.vehicles)) return failure('VALIDATION_FAILED', error);
    // A user with one location needs no choice; with several the lead must name one
    const allowed = locationIdsInView(request);
    const locationId = allowed.includes(dto.store_id)
      ? dto.store_id
      : allowed.length === 1
        ? allowed[0]
        : undefined;
    if (!locationId) return failure('VALIDATION_FAILED', 'Choose the location of the lead');
    const lead = buildNewLead(dto, ownerOf(dto.owner_id), vehicleNamesOf(dto.vehicles), locationId);
    // The backend adds the lead to a saved customer with the same phone or email
    const isExistingCustomer = LEADS.some((item) =>
      isSamePerson(item, digitsOf(dto.phone), dto.email.trim().toLowerCase()),
    );
    lead.log = createdLogOf(crmUserOf(request).name);
    LEADS.unshift(lead);
    setTypedDealInfo(lead, dto.profile, dto.trade_in, true);
    return created({ ...lead, is_existing_customer: isExistingCustomer }, 'Created successfully');
  }),
];
