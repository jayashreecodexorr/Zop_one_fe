import {
  JOURNEY_STEPS,
  REQUESTED_ITEMS,
  type JourneyStage,
  type LeadProfile,
  type LeadStatus,
  type TradeInDto,
  type UpdateLeadDto,
} from '@/modules/leads';
import { vehicleName } from '@/modules/inventory';
import { localDateTime } from '@/shared/utils/format-date';
import { apiUrl, failure, notFound, success } from '../mock-utils';
import type { LeadChange, LeadChanges, LeadLogDraft } from '../lead-flow.types';
import type { MockLead } from '../mocks.types';
import { createDealFor } from './deals.data';
import { changeDealInfo, dealInfoOf } from './lead-profile.data';
import { buildLeadDetail, LEADS } from './leads.data';
import { can } from './scope.data';
import { crmUserOf } from './users.data';
import { INVENTORY } from './vehicles.data';

export const LEAD_URL = apiUrl('/leads/:id');
export const CLOSED: readonly LeadStatus[] = ['sold', 'lost', 'junk'];
const CONTACT_TYPES: readonly string[] = ['call', 'message', 'email'];
const DAY_MS = 86_400_000;
const CONFIRM_CALL = 'Call to confirm appointment';

/** The confirm call is done once the appointment is confirmed or the customer came. */
const finishConfirmCall = (lead: MockLead, changes: LeadChanges): void => {
  if (!lead.next_action?.for_appointment) return;
  changes.event('action_done', lead.next_action.title);
  changes.next(null);
};

const stageIndex = (stage: JourneyStage): number =>
  JOURNEY_STEPS.findIndex(({ value }) => value === stage);

export const changesOf = (lead: MockLead, author: string): LeadChanges => {
  const record = (draft: LeadLogDraft) => {
    const at = localDateTime(new Date());
    lead.log.push({ ...draft, id: `log-${lead.id}-${lead.log.length + 1}`, author, at });
    lead.last_activity = { channel: lead.last_activity?.channel ?? 'call', at };
  };
  return {
    event: (event, detail = null) => record({ type: 'event', event, detail }),
    advance: (stage) => {
      if (stageIndex(stage) <= stageIndex(lead.journey_stage)) return;
      lead.journey_stage = stage;
      lead.stage_days = 0;
      record({ type: 'journey', stage });
    },
    move: (stage) => {
      if (stage === lead.journey_stage) return;
      lead.journey_stage = stage;
      lead.stage_days = 0;
      record({ type: 'journey', stage });
    },
    assigned: (assignees) => record({ type: 'assigned', assignees }),
    notePinned: () => record({ type: 'note_pinned' }),
    status: (status) => {
      if (lead.status_code === status) return;
      record({ type: 'status', from: lead.status_code, status });
      lead.status_code = status;
    },
    next: (next, forAppointment = false) => {
      lead.next_action = next && {
        ...next,
        is_overdue: new Date(next.due_at) < new Date(),
        for_appointment: forAppointment,
      };
      lead.follow_up = lead.next_action?.is_overdue ? 'overdue' : next ? null : 'no_next_action';
    },
  };
};

/** The answer to a change of a sold lead: it never changes again, new interest is a new lead. */
export const SOLD_ERROR = 'This lead is sold and cannot change; new interest is a new lead';

/** Changes an open lead from another screen (board, quote) and answers with it. */
export const changeLead = (id: string, request: Request, change: LeadChange) => {
  const lead = LEADS.find((item) => item.id === id);
  if (!lead) return notFound();
  if (!can(request, 'leads.update')) return failure('FORBIDDEN');
  if (lead.status_code === 'sold') return failure('INVALID_STATE', SOLD_ERROR);
  if (CLOSED.includes(lead.status_code)) {
    return failure('INVALID_STATE', 'This lead is closed; reopen it first');
  }
  const error = change(lead, changesOf(lead, crmUserOf(request).name));
  if (error) return failure('INVALID_STATE', error);
  return success(buildLeadDetail(lead, crmUserOf(request).id), 'Updated successfully');
};

/** What is wrong with the typed deal details, or undefined when they are fine. */
export const dealError = (
  profile: LeadProfile | undefined,
  tradeIn: TradeInDto | null | undefined,
): string | undefined => {
  const amounts = [
    profile?.budget_min,
    profile?.budget_max,
    profile?.payment_goal,
    profile?.max_down_payment,
    tradeIn?.trade_value,
    tradeIn?.payoff_amount,
  ];
  if (amounts.some((amount) => typeof amount === 'number' && amount < 0)) {
    return 'An amount is less than 0';
  }
  const { budget_min: budgetMin = null, budget_max: budgetMax = null } = profile ?? {};
  if (budgetMin !== null && budgetMax !== null && budgetMin > budgetMax) {
    return 'The budget from is more than the budget to';
  }
  return tradeIn && !tradeIn.vehicle.trim() ? 'The trade-in needs a vehicle' : undefined;
};

/** Why the work in the body cannot be done on this lead (409), checked before anything changes. */
export const workError = (lead: MockLead, dto: UpdateLeadDto): string | undefined => {
  if (dto.appointment_status && !lead.appointment) return 'No appointment is booked';
  // Appt. Set is reached by booking: booked before or in the same body
  if (dto.journey_stage === 'appointment' && !lead.appointment && !dto.appointment) {
    return 'No appointment is booked';
  }
  if (dto.showroom?.action === 'check_in' && lead.is_in_showroom) {
    return 'The customer is already checked in';
  }
  if (dto.showroom?.action === 'check_out' && !lead.is_in_showroom) {
    return 'The customer is not checked in';
  }
  const keys = dealInfoOf(lead).requested_items.map(({ document_type: key }) => key);
  return dto.requested_items?.some(({ document_type: key }) => !keys.includes(key))
    ? 'This document is not on the list'
    : undefined;
};

const doNextAction = (lead: MockLead, dto: UpdateLeadDto, changes: LeadChanges): void => {
  const done = lead.next_action;
  if (dto.next_action_done && done) {
    changes.event('action_done', done.title);
    // A call, message or email reached the customer
    if (CONTACT_TYPES.includes(done.type)) {
      lead.is_untouched = false;
      if (lead.status_code === 'open') changes.status('working');
      changes.advance('contacted');
    }
  }
  const { next_action: next } = dto;
  if (next) changes.event('next_action_saved', next.title);
  else if (next === null && !dto.next_action_done && done) {
    changes.event('next_action_removed', done.title);
  }
  if (next !== undefined) changes.next(next);
  else if (dto.next_action_done) changes.next(null);
};

const doAppointment = (lead: MockLead, dto: UpdateLeadDto, changes: LeadChanges): void => {
  if (dto.appointment) {
    const { starts_at: startsAt, purpose } = dto.appointment;
    changes.event(lead.appointment ? 'appointment_moved' : 'appointment_booked', purpose);
    lead.appointment = { starts_at: startsAt, purpose, is_confirmed: false };
    lead.is_untouched = false;
    changes.advance('appointment');
    // Unless the body sets its own, the next action is the call to confirm, a day before
    if (dto.next_action === undefined) {
      const dueAt = new Date(Math.max(Date.now(), new Date(startsAt).getTime() - DAY_MS));
      changes.next({ type: 'call', title: CONFIRM_CALL, due_at: localDateTime(dueAt) }, true);
      changes.event('next_action_saved', CONFIRM_CALL);
    }
  }
  const { appointment } = lead;
  if (!dto.appointment_status || !appointment) return;
  if (dto.appointment_status === 'confirmed') {
    appointment.is_confirmed = true;
    changes.event('appointment_confirmed', appointment.purpose);
    finishConfirmCall(lead, changes);
    return;
  }
  lead.appointment = null;
  if (dto.appointment_status === 'cancelled') {
    changes.event('appointment_cancelled', appointment.purpose);
    if (lead.next_action?.for_appointment) {
      changes.event('next_action_removed', lead.next_action.title);
      changes.next(null);
    }
    return;
  }
  lead.last_visit = { ...appointment, outcome: 'no_show' };
  changes.event('no_show', appointment.purpose);
  changes.next({
    type: 'call',
    title: 'Rebook missed appointment',
    due_at: localDateTime(new Date()),
  });
  lead.follow_up = 'missed_appointment';
};

const doShowroom = (lead: MockLead, dto: UpdateLeadDto, changes: LeadChanges): void => {
  const { showroom } = dto;
  if (showroom?.action === 'check_in') {
    lead.is_in_showroom = true;
    lead.last_visit = null;
    lead.is_be_back = false;
    lead.is_untouched = false;
    if (lead.appointment) lead.appointment.is_confirmed = true;
    changes.event('checked_in');
    finishConfirmCall(lead, changes);
    changes.advance('visit');
  }
  if (showroom?.action !== 'check_out') return;
  lead.is_in_showroom = false;
  lead.is_on_test_drive = false;
  lead.last_visit = {
    starts_at: lead.appointment?.starts_at ?? localDateTime(new Date()),
    purpose: lead.appointment?.purpose ?? 'Showroom Visit',
    outcome: 'left',
  };
  // The visit happened, so the appointment is done
  lead.appointment = null;
  lead.is_be_back = true;
  if (showroom.had_test_drive) changes.advance('test_drive');
  if (showroom.got_numbers) changes.advance('numbers');
  changes.event('checked_out');
  changes.next({ type: 'call', title: 'Be-back call', due_at: showroom.call_back_at });
};

/**
 * Closes the lead as sold with its primary vehicle (the first); a lead without a vehicle can be sold
 * too. The deal stands in for the one the DMS makes. The lead never changes again.
 */
export const doSold = (lead: MockLead, changes: LeadChanges): void => {
  const vehicle = INVENTORY.find((item) => vehicleName(item) === lead.vehicles[0]);
  if (vehicle) createDealFor(lead, vehicleName(vehicle), vehicle.stock_number);
  if (lead.is_in_showroom) changes.event('checked_out');
  lead.is_in_showroom = false;
  lead.is_be_back = false;
  lead.appointment = null;
  changes.advance('sold');
  changes.status('sold');
  changes.next(null);
  lead.follow_up = null;
};

/** Every document set to requested goes in one email; answers whether one was sent. */
const doItems = (lead: MockLead, dto: UpdateLeadDto, changes: LeadChanges): boolean => {
  const asked = dto.requested_items ?? [];
  changeDealInfo(lead, {
    requested_items: dealInfoOf(lead).requested_items.map(
      (item) => asked.find(({ document_type: key }) => key === item.document_type) ?? item,
    ),
  });
  const emailed = asked.filter(({ status }) => status === 'requested');
  if (emailed.length > 0) {
    changes.event(
      'items_requested',
      emailed.map(({ document_type: key }) => REQUESTED_ITEMS[key]).join(', '),
    );
  }
  asked
    .filter(({ status }) => status !== 'requested')
    .forEach(({ document_type: key, status }) =>
      changes.event('item_status', `${REQUESTED_ITEMS[key]}: ${status}`),
    );
  return emailed.length > 0;
};

/** Does the work in the body, after workError passed; answers whether an email was sent. */
export const doWork = (lead: MockLead, dto: UpdateLeadDto, changes: LeadChanges): boolean => {
  if (dto.is_flagged !== undefined && dto.is_flagged !== dealInfoOf(lead).is_flagged) {
    changeDealInfo(lead, { is_flagged: dto.is_flagged });
    changes.event(dto.is_flagged ? 'flagged' : 'unflagged');
  }
  doNextAction(lead, dto, changes);
  doAppointment(lead, dto, changes);
  doShowroom(lead, dto, changes);
  return doItems(lead, dto, changes);
};
