import { http } from 'msw';
import type { CreateLeadDto } from '@/modules/leads';
import { vehicleName } from '@/modules/inventory';
import { buildLeadDetail, LEADS } from '../data/leads.data';
import { pipelineForNew } from '../data/pipelines.data';
import { crmUserOf, USERS } from '../data/users.data';
import { INVENTORY } from '../data/vehicles.data';
import { apiUrl, notFound, success } from '../mock-utils';
import type { UserSummary } from '@/shared/types/user.types';
import { localDateTime } from '@/shared/utils/format-date';
import type { IdParams, MockLead, NewLeadDto } from '../mocks.types';

const FIRST_CONTACT = 'First contact';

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
  bdc: [],
  source_id: dto.source_id,
  campaign_id: dto.campaign_id,
  status_code: 'not_contacted',
  purchase_type: dto.purchase_type,
  pipeline_id: pipelineForNew(dto.purchase_type).id,
  journey_stage: dto.is_in_showroom ? 'visit' : 'created',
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
  is_in_showroom: dto.is_in_showroom,
  log: [],
  follow_up: null,
});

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

/**
 * One demo lead. Real leads come from the backend; these are opened from the screens that are not
 * connected yet, for example Home and the calendar.
 */
export const leadsHandlers = [
  http.get<IdParams>(apiUrl('/leads/:id'), ({ params, request }) => {
    const lead = LEADS.find(({ id }) => id === params.id);
    return lead ? success(buildLeadDetail(lead, crmUserOf(request).id)) : notFound();
  }),
];
