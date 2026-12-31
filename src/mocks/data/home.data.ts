import { DEAL_STAGE_ORDER } from '@/modules/deals';
import type {
  HomeDealStage,
  PriorityAction,
  PrioritySignal,
  SalesHomeData,
  TeamHomeData,
} from '@/modules/home';
import type { PipelineStage, StageCount } from '@/modules/opportunities';
import { activityAt, TODAY_DATE } from '../mock-utils';
import type { UserSummary } from '@/shared/types/user.types';
import type { MockDeal, MockLead } from '../mocks.types';
import { appointmentsOf } from './appointments.data';
import { QUEUE } from './bdc-queue.data';
import { DEALS, isSoldIn } from './deals.data';
import { LEADS } from './leads.data';
import { demoColumnsOf } from './journey.data';
import { boardStageOf } from './pipeline.data';
import { TARGETS, THIS_MONTH } from './targets.data';
import { TASKS } from './tasks.data';
import { USERS } from './users.data';

/** Minutes to the first answer to a new lead; the mock keeps no message times to measure it. */
const FIRST_RESPONSE: Readonly<Record<string, number>> = {
  [USERS.laura.id]: 6,
  [USERS.devin.id]: 8,
  [USERS.vivek.id]: 11,
  [USERS.sam.id]: 3,
};

const SALES_TEAM: UserSummary[] = [USERS.laura, USERS.devin, USERS.vivek, USERS.sam];

const OPEN_STATUSES = new Set<MockLead['status_code']>([
  'not_contacted',
  'working',
  'returning_later',
]);

/** Deals, targets, tasks and appointments of the locations in view, from the same data as their pages. */
const scopeOf = (leads: MockLead[], locationIds: string[]) => {
  const deals = DEALS.filter(({ location_id: locationId }) => locationIds.includes(locationId));
  const today = appointmentsOf(leads, deals).filter(({ starts_at: startsAt }) =>
    startsAt.startsWith(TODAY_DATE),
  );
  const isMine = (userId?: string) => (owner: UserSummary | null) =>
    !userId || owner?.id === userId;
  return {
    sold: (userId?: string) =>
      deals.filter((deal) => isMine(userId)(deal.owner) && isSoldIn(deal)).length,
    target: (userId?: string) =>
      TARGETS.filter(
        (item) =>
          item.month === THIS_MONTH &&
          locationIds.includes(item.location_id) &&
          isMine(userId)(item.user),
      ).reduce((sum, { target }) => sum + target, 0),
    openDeals: (userId?: string) =>
      deals.filter((deal) => deal.status === 'open' && isMine(userId)(deal.owner)),
    deliveredToday: (userId?: string) =>
      deals.filter(
        (deal) => isMine(userId)(deal.owner) && deal.delivered_at?.startsWith(TODAY_DATE),
      ).length,
    appointments: (userId?: string) => today.filter(({ owner }) => isMine(userId)(owner)),
    overdue: (userId?: string) =>
      TASKS.filter(
        (task) =>
          !task.done_at &&
          locationIds.includes(task.location_id) &&
          isMine(userId)(task.owner) &&
          // Overdue as on Tasks: due before today
          task.due_at.slice(0, 10) < TODAY_DATE,
      ).length,
    openLeads: (userId?: string) =>
      leads.filter((lead) => OPEN_STATUSES.has(lead.status_code) && isMine(userId)(lead.owner)),
  };
};

const dealPipelineOf = (open: MockDeal[], deliveredToday: number): StageCount<HomeDealStage>[] => [
  ...DEAL_STAGE_ORDER.map((stage) => ({
    stage,
    count: open.filter((deal) => deal.stage === stage).length,
  })),
  { stage: 'delivered_today', count: deliveredToday },
];

/** Live counts of the board, so Home and Opportunities always agree. */
const pipelineOf = (leads: MockLead[]): PipelineStage[] =>
  demoColumnsOf((stage) => leads.filter((lead) => boardStageOf(lead) === stage).length);

const total = (stages: PipelineStage[]): number =>
  stages.reduce((sum, { count }) => sum + count, 0);

const scheduleOf = (userId: string): SalesHomeData['schedule'] =>
  LEADS.flatMap(({ id, name, owner, appointment, vehicles }) =>
    owner?.id === userId && appointment?.starts_at.startsWith(TODAY_DATE)
      ? [
          {
            id: `appointment-${id}`,
            lead_id: id,
            customer: name,
            vehicle: vehicles[0] ?? '',
            ...appointment,
          },
        ]
      : [],
  ).sort((a, b) => a.starts_at.localeCompare(b.starts_at));

/** Which open lead of the user is worth working on now, and the step to take, by its stage. */
const PRIORITY_BY_STAGE: Partial<
  Record<MockLead['journey_stage'], [PrioritySignal, PriorityAction]>
> = {
  test_drive: ['test_drive_done', 'send_quote'],
  numbers: ['numbers', 'mark_sold'],
  contacted: ['high_intent', 'call'],
  appointment: ['in_market', 'confirm'],
};

const prioritiesOf = (userId: string): SalesHomeData['priorities'] =>
  Object.entries(PRIORITY_BY_STAGE).flatMap(([stage, rule]) => {
    const lead = LEADS.find(
      (item) =>
        item.owner?.id === userId && item.journey_stage === stage && item.status_code !== 'sold',
    );
    if (!lead || !rule) return [];
    const [signal, action] = rule;
    return [
      {
        lead_id: lead.id,
        name: lead.name,
        phone: lead.phone,
        vehicle: lead.vehicles[0] ?? '',
        signal,
        action,
      },
    ];
  });

export const buildSalesHome = (
  userId: string,
  leads: MockLead[],
  locationIds: string[],
): SalesHomeData => {
  const scope = scopeOf(leads, locationIds);
  const mine = leads.filter(({ owner }) => owner?.id === userId);
  const pipeline = pipelineOf(mine);
  const open = scope.openDeals(userId);
  const appointments = scope.appointments(userId);
  return {
    kpis: {
      sold: scope.sold(userId),
      sold_target: scope.target(userId),
      opportunities: total(pipeline),
      opportunities_change: 12,
      appointments_today: appointments.length,
      test_drives_today: appointments.filter(({ type }) => type === 'test_drive').length,
      in_finance: open.filter(({ stage }) => stage === 'in_finance').length,
      pending_delivery: open.length,
    },
    action_plan: {
      overdue: scope.overdue(userId),
      newLeads: pipeline.find(({ stage }) => stage === 'created')?.count ?? 0,
      confirmAppointments: appointments.filter(({ state }) => state === 'not_confirmed').length,
      noNextAction: scope.openLeads(userId).filter(({ next_action: nextAction }) => !nextAction)
        .length,
      pendingDeposits: open.filter(
        ({ stage, is_deposit_paid: isDepositPaid }) => stage === 'deposit' && !isDepositPaid,
      ).length,
      queue: QUEUE.filter(({ worker }) => worker.id === userId).length,
    },
    schedule: scheduleOf(userId),
    priorities: prioritiesOf(userId),
    opportunity_pipeline: pipeline,
    deal_pipeline: dealPipelineOf(open, scope.deliveredToday(userId)),
  };
};

/** Open leads of the request's locations that nobody works on yet. */
const unassignedOf = (leads: MockLead[]): TeamHomeData['unassigned'] =>
  leads
    .filter(
      ({ owner, status_code: status }) =>
        owner === null && !['sold', 'bought_elsewhere', 'junk_lead'].includes(status),
    )
    // The seeded leads keep no creation time; the last activity stands in for it
    .map((lead) => ({
      id: lead.id,
      name: lead.name,
      source_id: lead.source_id,
      vehicle: lead.vehicles[0] ?? '',
      created_at: activityAt(lead),
    }));

export const buildTeamHome = (leads: MockLead[], locationIds: string[]): TeamHomeData => {
  const scope = scopeOf(leads, locationIds);
  const unassigned = unassignedOf(leads);
  const pipeline = pipelineOf(leads);
  const appointments = scope.appointments();
  const team = SALES_TEAM.filter(
    ({ id }) => scope.target(id) > 0 || scope.openLeads(id).length > 0,
  );
  return {
    kpis: {
      sold: scope.sold(),
      sold_target: scope.target(),
      open_opportunities: total(pipeline),
      unassigned_leads: unassigned.length,
      appointments_today: appointments.length,
      in_showroom: leads.filter(({ is_in_showroom: isInShowroom }) => isInShowroom).length,
      pending_delivery: scope.openDeals().length,
    },
    leaderboard: team
      .map(({ id, name }) => ({
        user_id: id,
        name,
        open_leads: scope.openLeads(id).length,
        appointments_today: scope.appointments(id).length,
        sold: scope.sold(id),
        target: scope.target(id),
        overdue: scope.overdue(id),
        first_response_minutes: FIRST_RESPONSE[id] ?? 0,
      }))
      .sort((first, second) => second.sold - first.sold),
    unassigned,
    attention: {
      overdue: scope.overdue(),
      noNextAction: scope.openLeads().filter(({ next_action: nextAction }) => !nextAction).length,
      unconfirmedToday: appointments.filter(({ state }) => state === 'not_confirmed').length,
      numbersStale: scope
        .openLeads()
        .filter((lead) => boardStageOf(lead) === 'numbers' && lead.stage_days > 3).length,
    },
    opportunity_pipeline: pipeline,
    deal_pipeline: dealPipelineOf(scope.openDeals(), scope.deliveredToday()),
  };
};
