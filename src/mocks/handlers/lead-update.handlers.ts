import { http } from 'msw';
import { toLocal, withTimes, type UpdateLeadDto } from '@/modules/leads';
import {
  changesOf,
  CLOSED,
  dealError,
  doSold,
  doWork,
  LEAD_URL,
  SOLD_ERROR,
  workError,
} from '../data/lead-flow.data';
import { isCustomValue, saveLeadValues } from '../data/custom-columns.data';
import { assignLead } from '../data/lead-assign.data';
import { changeFields } from '../data/lead-extras.data';
import { dealInfoOf, setTypedDealInfo } from '../data/lead-profile.data';
import { buildLeadDetail } from '../data/leads.data';
import { can, leadsInView, locationIdsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { failure, notFound, success } from '../mock-utils';
import type { IdParams, MockLead } from '../mocks.types';
import { hasBadVehicle, ownerOf, vehicleNamesOf } from './leads.handlers';

/** What a user with only showroom.manage (reception) may send. */
const DESK_FIELDS: readonly string[] = ['appointment', 'appointment_status', 'showroom'];
/** Work on the lead; a lost or junk lead must be reopened in the same body first. */
const WORK_FIELDS: readonly string[] = [
  ...DESK_FIELDS,
  'journey_step',
  'next_action',
  'next_action_done',
  'requested_items',
];

/** What the Edit form can change, as text, so the log can name what changed (the team logs its own entry). */
const editedFieldsOf = (lead: MockLead): Record<string, string> => {
  const { profile, trade_in: tradeIn } = dealInfoOf(lead);
  return {
    source: lead.source_id,
    campaign: lead.campaign_id ?? '',
    type: lead.purchase_type ?? '',
    vehicles: lead.vehicles.join(),
    budget: JSON.stringify(profile),
    'trade-in': JSON.stringify(tradeIn),
  };
};

/** Why the body is not valid (400), or undefined. */
const bodyError = (dto: UpdateLeadDto, fields: string[]): string | undefined => {
  if (fields.length === 0) return 'Send at least one change';
  if (dto.appointment && dto.appointment_status) {
    return 'Send appointment or appointmentStatus, not both';
  }
  if ((dto.status_reason?.length ?? 0) > 500) return 'The reason is longer than 500 characters';
  if (!Object.values(dto.custom_values ?? {}).every(isCustomValue)) return 'A value is too long';
  return dealError(dto.profile, dto.trade_in);
};

/** The edit fields of the body: what the Edit Lead form saves. */
const editLead = (lead: MockLead, dto: UpdateLeadDto, request: Request): void => {
  const { bdc_ids: bdcIds, vehicles, purchase_type: type } = dto;
  if (dto.store_id && locationIdsInView(request).includes(dto.store_id)) {
    lead.store_id = dto.store_id;
  }
  setTypedDealInfo(lead, dto.profile, dto.trade_in, false);
  if (dto.source_id) lead.source_id = dto.source_id;
  if (type !== undefined) lead.purchase_type = type;
  assignLead(lead, dto);
  if (bdcIds) lead.bdc = bdcIds.flatMap((id) => ownerOf(id) ?? []);
  if (vehicles) lead.vehicles = vehicleNamesOf(vehicles);
  if (dto.campaign_id !== undefined) lead.campaign_id = dto.campaign_id;
  changeFields(lead, dto);
  if (dto.custom_values) saveLeadValues(lead.id, dto.custom_values);
};

export const leadUpdateHandlers = [
  // The one request that changes a lead, as the backend does
  http.patch<IdParams, UpdateLeadDto>(LEAD_URL, async ({ params, request }) => {
    const lead = leadsInView(request).find(({ id }) => id === params.id);
    if (!lead) return notFound();
    // The demo data keeps local times without a zone
    const dto = withTimes(await request.json(), toLocal);
    const fields = Object.keys(dto);
    const isDeskOnly = fields.every((name) => DESK_FIELDS.includes(name));
    if (!can(request, 'leads.update') && !(isDeskOnly && can(request, 'showroom.manage'))) {
      return failure('FORBIDDEN');
    }
    if (lead.status_code === 'sold') return failure('INVALID_STATE', SOLD_ERROR);
    const invalid = bodyError(dto, fields);
    if (invalid || hasBadVehicle(dto.vehicles)) return failure('VALIDATION_FAILED', invalid);
    const isSelling = dto.status_code === 'sold';
    if (isSelling && CLOSED.includes(lead.status_code)) {
      return failure('INVALID_STATE', 'This lead is closed; reopen it first');
    }
    if (isSelling && fields.some((name) => WORK_FIELDS.includes(name))) {
      return failure('INVALID_STATE', 'Mark as sold on its own, without other work');
    }
    const isClosed =
      CLOSED.includes(lead.status_code) && (!dto.status_code || CLOSED.includes(dto.status_code));
    if (isClosed && fields.some((name) => WORK_FIELDS.includes(name))) {
      return failure('INVALID_STATE', 'This lead is closed; reopen it first');
    }
    const blocked = workError(lead, dto);
    if (blocked) return failure('INVALID_STATE', blocked);

    const changes = changesOf(lead, crmUserOf(request).name);
    if (dto.status_code && !isSelling) {
      changes.status(dto.status_code);
      lead.lost_reason = CLOSED.includes(dto.status_code) ? dto.status_reason || null : null;
    }
    const before = editedFieldsOf(lead);
    const ownerBefore = lead.owner?.id;
    editLead(lead, dto, request);
    if (lead.owner?.id !== ownerBefore) {
      if (lead.owner) changes.assigned([lead.owner]);
      else changes.event('edited', 'Removed the owner');
    }
    const after = editedFieldsOf(lead);
    const changed = Object.keys(after).filter((name) => after[name] !== before[name]);
    if (changed.length > 0) changes.event('edited', `Changed ${changed.join(', ')}`);
    // After the edit, so a new primary vehicle in the same body is the one sold
    if (isSelling) doSold(lead, changes);
    const emailSent = doWork(lead, dto, changes) || null;
    return success(
      { ...buildLeadDetail(lead, crmUserOf(request).id), email_sent: emailSent },
      emailSent ? 'Sent to the customer by email' : 'Updated successfully',
    );
  }),
];
