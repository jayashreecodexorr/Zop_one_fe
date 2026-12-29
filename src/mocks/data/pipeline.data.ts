import type { JourneyStage } from '@/modules/leads';
import { JOURNEY_STAGE_OF, STAGE_ORDER, type OpportunityStage } from '@/modules/opportunities';
import { dayFromToday } from '../mock-utils';
import type { MockLead, OpportunitySeed, PipelinePlan } from '../mocks.types';
import { EXAMPLES } from './pipeline-examples.data';
import { LOCATIONS } from './locations.data';
import { USERS } from './users.data';

const BOARD_OF: Partial<Record<JourneyStage, OpportunityStage>> = {
  created: 'new',
  contacted: 'contacted',
  appointment: 'appointment',
  visit: 'visit',
  test_drive: 'visit',
  numbers: 'numbers',
};

const CLOSED: readonly MockLead['status_code'][] = ['sold', 'lost', 'junk'];

/** The column of an open lead; undefined for a sold, lost or junk lead. */
export const boardStageOf = (lead: MockLead): OpportunityStage | undefined =>
  CLOSED.includes(lead.status_code) ? undefined : BOARD_OF[lead.journey_stage];

const TEAM = [USERS.laura, USERS.vivek, USERS.sam];

/** Devin's board, the rest of Brampton (Home: 41 / 38 / 29 / 21 / 13) and Mississauga (199 in all). */
const PLANS: [boolean, PipelinePlan][] = [
  [
    true,
    {
      counts: { new: 12, contacted: 9, appointment: 8, visit: 5, numbers: 3 },
      owners: [USERS.devin],
    },
  ],
  [
    true,
    {
      counts: { new: 29, contacted: 29, appointment: 21, visit: 16, numbers: 10 },
      owners: TEAM,
      unassigned: 7,
    },
  ],
  [
    false,
    { counts: { new: 16, contacted: 15, appointment: 12, visit: 8, numbers: 6 }, owners: TEAM },
  ],
];

/** What a salesperson typed when closing; some close without a reason. */
const LOST_SEEDS: readonly Pick<MockLead, 'status_code' | 'lost_reason'>[] = [
  { status_code: 'lost', lost_reason: 'Bought at another dealer' },
  { status_code: 'lost', lost_reason: 'Stopped answering calls' },
  { status_code: 'lost', lost_reason: 'Price too high' },
  { status_code: 'junk', lost_reason: 'Wrong phone number' },
  { status_code: 'lost', lost_reason: null },
];
const LOST_OWNERS = [USERS.devin, ...TEAM];
const APPOINTMENT_PURPOSES = ['Test Drive', 'Showroom Visit', 'Finance Meeting'];

const pick = <T>(list: readonly T[], index: number): T | undefined => list[index % list.length];

/** Writes one open stage onto a lead, keeping the parts that still fit. */
const place = (lead: MockLead, stage: OpportunityStage, n: number): void => {
  lead.journey_stage = JOURNEY_STAGE_OF[stage];
  lead.status_code = stage === 'new' ? 'open' : 'working';
  lead.stage_days = n % 9;
  lead.is_hot = n % 6 === 0;
  lead.is_untouched = stage === 'new';
  lead.is_in_showroom = false;
  lead.is_on_test_drive = false;
  lead.last_visit = null;
  lead.is_be_back = false;
  lead.appointment =
    stage === 'appointment'
      ? {
          starts_at: dayFromToday(1 + (n % 4), `${10 + (n % 7)}:00`),
          purpose: pick(APPOINTMENT_PURPOSES, n) ?? 'Test Drive',
          is_confirmed: n % 2 === 0,
        }
      : null;
};

const applyExample = (lead: MockLead, seed: OpportunitySeed): void => {
  place(lead, seed.stage, 1);
  lead.name = seed.name;
  lead.owner = seed.owner;
  lead.stage_days = seed.stage_days ?? lead.stage_days;
  lead.is_hot = seed.is_hot ?? false;
  lead.is_in_showroom = seed.is_in_showroom ?? false;
  lead.is_on_test_drive = seed.is_on_test_drive ?? false;
  lead.last_visit = seed.last_visit ?? null;
  if (seed.vehicle) lead.vehicles = [seed.vehicle];
  if (seed.source) lead.source = seed.source;
  if (seed.next_action !== undefined) lead.next_action = seed.next_action;
  if (seed.appointment !== undefined) lead.appointment = seed.appointment;
};

const lose = (lead: MockLead, n: number): void => {
  const seed = pick(LOST_SEEDS, n);
  lead.status_code = seed?.status_code ?? 'lost';
  lead.lost_reason = seed?.lost_reason ?? null;
  lead.closed_at = dayFromToday(-1 - (n % 25), '15:00');
  lead.owner = pick(LOST_OWNERS, n) ?? null;
  lead.appointment = null;
  lead.next_action = null;
  lead.is_in_showroom = false;
};

/**
 * Sets the stages, owners and statuses of the seeded leads so the board, Home and the reports show the
 * numbers of the Phase 1 brief: 142 open in Brampton (Devin 37), 57 in Mississauga, 23 lost in Brampton.
 */
export const seedPipeline = (leads: MockLead[]): void => {
  const used = new Set<MockLead>();
  const isBrampton = (lead: MockLead) => lead.store_id === LOCATIONS.brampton.id;
  // The one sold first lead stays sold
  const keep = (lead: MockLead) => lead.status_code === 'sold' && lead.id === 'lead-7';
  const free = (inBrampton: boolean) => (lead: MockLead) =>
    !used.has(lead) && !keep(lead) && isBrampton(lead) === inBrampton;
  // A named card without a lead of that name renames one of the last leads; the first ones keep their names for the conversations
  const take = (inBrampton: boolean, name?: string): MockLead | undefined => {
    const lead = name
      ? (leads.find((item) => item.name === name && free(inBrampton)(item)) ??
        leads.findLast(free(inBrampton)))
      : leads.find(free(inBrampton));
    if (lead) used.add(lead);
    return lead;
  };

  const placed = new Map<PipelinePlan, Record<OpportunityStage, number>>();
  const countOf = (plan: PipelinePlan) =>
    placed.get(plan) ?? { new: 0, contacted: 0, appointment: 0, visit: 0, numbers: 0 };
  for (const seed of EXAMPLES) {
    const lead = take(true, seed.name);
    const plan = PLANS[seed.owner?.id === USERS.devin.id ? 0 : 1]?.[1];
    if (!lead || !plan) continue;
    applyExample(lead, seed);
    placed.set(plan, { ...countOf(plan), [seed.stage]: countOf(plan)[seed.stage] + 1 });
  }

  let n = 0;
  for (const [inBrampton, plan] of PLANS) {
    let unassigned = EXAMPLES.filter(({ owner }) => owner === null).length;
    for (const stage of STAGE_ORDER) {
      for (let index = countOf(plan)[stage]; index < plan.counts[stage]; index += 1) {
        const lead = take(inBrampton);
        if (!lead) break;
        n += 1;
        place(lead, stage, n);
        const hasNoOwner = stage === 'new' && unassigned < (plan.unassigned ?? 0);
        if (hasNoOwner) unassigned += 1;
        lead.owner = hasNoOwner ? null : (pick(plan.owners, n) ?? null);
      }
    }
  }
  leads
    .filter((lead) => !used.has(lead) && !keep(lead))
    .forEach((lead, index) => lose(lead, index));
};
