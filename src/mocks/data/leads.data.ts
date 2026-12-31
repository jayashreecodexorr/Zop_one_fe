import type {
  LeadDetail,
  LeadNextAction,
  LeadSource,
  LeadStatus,
  PurchaseType,
} from '@/modules/leads';
import type { Channel, ContactChannel } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';
import { december } from '../mock-utils';
import type { MockLead } from '../mocks.types';
import { MICHAEL_LOG, seedLogOf } from './lead-log.data';
import { withExtras } from './lead-extras.data';
import { dealInfoOf } from './lead-profile.data';
import { noteSummaryOf } from './lead-notes.data';
import { seedColumns } from './lead-columns.data';
import { demoJourneyOf, followUpsOf, leadStageOf } from './lead-stage.data';
import { seedPipeline } from './pipeline.data';
import { locationOfLead, LOCATIONS } from './locations.data';
import { DEALERSHIP, USERS } from './users.data';
import { VEHICLE_NAMES, vehicleByName } from './vehicles.data';

const LEAD_COUNT = 248;
const CAMPAIGN = 'December Finance';

const NAMES = [
  ...['Michael Smith', 'Barbara Jones', 'Daniel Thomas', 'Sarah Carter', 'James Miller'],
  ...['Robert Patel', 'Lisa Wong', 'Anthony Russo', 'Sarah Wilson', 'James Brown'],
  ...['Daniel Lee', 'Aman Kaur', 'Ryan Patel', 'Lisa Tran', 'Chris Martin'],
  ...['Mark Evans', 'Priya Sharma', 'Kevin Moore', 'Emily Clark', 'Omar Hassan'],
  ...['Natalie Green', 'Jason Scott', 'Maria Garcia', 'Tyler Adams', 'Sofia Rossi'],
  ...['Brandon King', 'Hannah Baker', 'Victor Nguyen', 'Grace Campbell', 'Ethan Walker'],
];
const FIRST_NAMES = NAMES.map((name) => name.split(' ')[0] ?? name);
const LAST_NAMES = NAMES.map((name) => name.split(' ')[1] ?? name);

const OTHER_OWNERS = [USERS.sam, USERS.laura, USERS.vivek];
const SOURCES: LeadSource[] = [
  'meta_ads',
  'website',
  'google_ads',
  'walk_in',
  'phone_up',
  'referral',
];
const ACTIVE_STATUSES: LeadStatus[] = ['working', 'not_contacted', 'returning_later'];
const TYPES: PurchaseType[] = ['finance', 'undecided', 'finance', 'cash'];
const CHANNELS: Channel[] = ['sms', 'email', 'call', 'whatsapp', 'instagram', 'facebook'];
const CONTACT_CHANNELS: ContactChannel[][] = [
  ['call', 'whatsapp', 'email'],
  ['call', 'email'],
  ['call', 'whatsapp', 'email'],
  ['call', 'sms', 'email'],
  ['call'],
];
const APPOINTMENT_TIMES = ['10:00', '13:30', '15:00', '16:30'];
const ACTIONS: Pick<LeadNextAction, 'type' | 'title'>[] = [
  { type: 'call', title: 'Follow-up call' },
  { type: 'message', title: 'Send vehicle photos' },
  { type: 'email', title: 'Email quote' },
  { type: 'task', title: 'Prepare numbers' },
];

/** Repeats a list for ever. */
const pick = <T>(list: readonly T[], index: number): T => {
  const item = list[index % list.length];
  if (item === undefined) throw new Error('The list is empty');
  return item;
};

/** The first page, as in the reference design. The rest of the values are generated. */
const FIRST_LEADS: Partial<MockLead>[] = [
  {
    owner: USERS.devin,
    source_id: 'meta_ads',
    campaign_id: CAMPAIGN,
    phone: '+1 (416) 555-0199',
    email: 'michael.smith@email.com',
    status_code: 'not_contacted',
    purchase_type: 'finance',
    journey_stage: 'appointment',
    vehicles: ['2024 Honda Civic EX', '2023 Toyota Camry SE', '2024 Hyundai Elantra'],
    appointment: { starts_at: december(9, '17:00'), purpose: 'Test Drive', is_confirmed: false },
    next_action: {
      type: 'call',
      title: 'Call to confirm appointment',
      due_at: december(9, '12:00'),
      is_overdue: false,
      for_appointment: true,
    },
    last_activity: { channel: 'sms', at: december(8, '10:12') },
    is_unread: true,
  },
  {
    owner: USERS.laura,
    status_code: 'not_contacted',
    journey_stage: 'appointment',
    appointment: { starts_at: december(8, '14:00'), purpose: 'Showroom Visit', is_confirmed: true },
  },
  {
    owner: USERS.devin,
    status_code: 'working',
    journey_stage: 'appointment',
    appointment: { starts_at: december(8, '11:00'), purpose: 'Test Drive', is_confirmed: true },
  },
  {
    owner: USERS.sam,
    status_code: 'not_contacted',
    journey_stage: 'created',
    is_untouched: true,
    is_unread: true,
  },
  { owner: USERS.vivek, status_code: 'working', journey_stage: 'visit', is_in_showroom: true },
  {
    owner: USERS.devin,
    status_code: 'returning_later',
    journey_stage: 'numbers',
    is_be_back: true,
    follow_up: 'overdue',
    next_action: {
      type: 'call',
      title: 'Be-back call',
      due_at: december(7, '16:00'),
      is_overdue: true,
      for_appointment: false,
    },
  },
  { owner: USERS.laura, status_code: 'sold', journey_stage: 'sold', is_unread: true },
  { owner: null, status_code: 'working', journey_stage: 'test_drive', is_in_showroom: true },
];

const nameOf = (index: number): string =>
  NAMES[index] ??
  `${pick(FIRST_NAMES, index)} ${pick(LAST_NAMES, index + Math.floor(index / LAST_NAMES.length))}`;

const inRange = (value: number, from: number, to: number): boolean => value >= from && value < to;

/**
 * `slot` is a unique number from 0 to 239 in mixed order. Every fact below takes a fixed range of
 * slots, so the totals are exactly the numbers of the reference design (42 mine, 18 unread, ...).
 */
const generateLead = (index: number): MockLead => {
  const slot = ((index - FIRST_LEADS.length) * 7) % (LEAD_COUNT - FIRST_LEADS.length);
  const isGenerated = index >= FIRST_LEADS.length;
  const has = (from: number, to: number): boolean => isGenerated && inRange(slot, from, to);
  const name = nameOf(index);
  const source = pick(SOURCES, index);
  const isToday = has(0, 4) || has(100, 101);
  const isMissed = has(20, 22);
  const isOverdue = has(4, 9);
  const hasNoAction = has(10, 18);
  const isSold = has(130, 147);
  const isUntouched = has(150, 175);
  const isInShowroom = has(101, 103);
  const isBeBack = has(110, 125);

  const stageOf = (): MockLead['journey_stage'] => {
    if (isSold) return 'sold';
    if (isUntouched) return 'created';
    if (isInShowroom) return 'visit';
    if (isBeBack) return 'numbers';
    return isToday || isMissed
      ? 'appointment'
      : pick(['contacted', 'test_drive', 'contacted'], index);
  };
  const statusOf = (): LeadStatus => {
    if (isSold) return 'sold';
    if (isUntouched) return 'not_contacted';
    return has(230, 240) ? 'junk_lead' : pick(ACTIVE_STATUSES, index);
  };

  return {
    id: `lead-${index + 1}`,
    name,
    phone: `+1 (905) 555-01${String(index % 100).padStart(2, '0')}`,
    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    contact_channels: pick(CONTACT_CHANNELS, index),
    owner: has(0, 39) ? USERS.devin : pick(OTHER_OWNERS, index),
    source_id: source,
    campaign_id: source === 'meta_ads' ? CAMPAIGN : null,
    status_code: statusOf(),
    purchase_type: pick(TYPES, index),
    journey_stage: stageOf(),
    vehicles: VEHICLE_NAMES.slice(index % 5, (index % 5) + (index % 3 === 0 ? 2 : 1)),
    appointment:
      isToday || isMissed
        ? {
            starts_at: december(isToday ? 8 : 7, pick(APPOINTMENT_TIMES, slot)),
            purpose: pick(['Test Drive', 'Showroom Visit', 'Finance Meeting'], slot),
            is_confirmed: isToday,
          }
        : null,
    next_action: hasNoAction
      ? null
      : {
          ...pick(ACTIONS, index),
          due_at: december(isOverdue ? 7 : 9 + (index % 3), pick(APPOINTMENT_TIMES, index)),
          for_appointment: false,
          is_overdue: isOverdue,
        },
    last_activity: {
      channel: pick(CHANNELS, index),
      at: december(index < 20 ? 8 : 7 - (index % 5), `09:${String(59 - (index % 50))}`),
    },
    is_unread: has(30, 45),
    is_untouched: isUntouched,
    is_be_back: isBeBack,
    is_in_showroom: isInShowroom,
    store_id: locationOfLead(index).id,
    log: [],
    stage_days: 0,
    is_hot: false,
    lost_reason: null,
    closed_at: null,
    is_on_test_drive: false,
    last_visit: null,
    follow_up: isOverdue
      ? 'overdue'
      : hasNoAction
        ? 'no_next_action'
        : isMissed
          ? 'missed_appointment'
          : null,
    ...FIRST_LEADS[index],
  };
};

export const LEADS: MockLead[] = Array.from({ length: LEAD_COUNT }, (_, index) =>
  generateLead(index),
);
seedPipeline(LEADS);
seedColumns(LEADS);
// The seeded history is written once, from the state the lead starts with
for (const lead of LEADS) lead.log = lead.id === 'lead-1' ? [...MICHAEL_LOG] : seedLogOf(lead);

/** What a website form sends beyond name, phone and email: shown as Extra Details. */
const WEBSITE_EXTRAS: LeadDetail['extra_details'] = [
  { key: 'utm_source', value: 'google' },
  { key: 'utm_campaign', value: 'winter-sales-2026' },
  { key: 'preferred_contact_time', value: 'Evenings after 6 pm' },
  { key: 'trade_in.vehicle', value: '2017 Mazda 3' },
  { key: 'trade_in.mileage', value: '98000' },
  { key: 'financing_needed', value: 'true' },
];

const MICHAEL_DETAIL: Partial<LeadDetail> = {
  extra_details: [
    { key: 'campaign_id', value: '23851234567890' },
    { key: 'form_name', value: 'Civic Test Drive Form' },
    { key: 'budget', value: '$30,000' },
  ],
};

/** The vehicle of lead-1 with quotes; they stay with it when the primary changes. */
const QUOTED_VEHICLE = '2024 Honda Civic EX';

/** The BDC agent who works on every demo lead with a salesperson. */
const seededBdc = ({ owner }: MockLead): UserSummary[] =>
  owner && owner.id !== USERS.sam.id ? [USERS.sam] : [];

const seededDetail = (lead: MockLead): Omit<LeadDetail, 'pinned_note'> => ({
  ...lead,
  ...leadStageOf(lead),
  follow_up: followUpsOf(lead),
  journey: demoJourneyOf(lead),
  conversation_id: lead.id.replace('lead', 'conversation'),
  dealership: Object.values(LOCATIONS).find(({ id }) => id === lead.store_id)?.name ?? DEALERSHIP,
  customer_id: lead.id.replace('lead', 'customer'),
  bdc: lead.bdc ?? seededBdc(lead),
  vehicles: lead.vehicles.map((name, index) => ({
    name,
    is_primary: index === 0,
    inventory: vehicleByName(name),
    quotes_count: lead.id === 'lead-1' && name === QUOTED_VEHICLE ? 2 : 0,
  })),
  extra_details: lead.source_id === 'website' ? WEBSITE_EXTRAS : [],
  tab_counts: {
    inquiries: 1,
    appraisals: 0,
    vehicles: lead.vehicles.length,
    tasks: lead.next_action ? 1 : 0,
    notes: 0,
  },
  delivery_stage: lead.status_code === 'sold' ? 'prep' : null,
  ...dealInfoOf(lead),
  ...(lead.id === 'lead-1' && MICHAEL_DETAIL),
});

/** The seeded detail; its log is the lead's, seeded first and then every change in the demo. */
export const buildLeadDetail = (lead: MockLead, userId: string): LeadDetail => {
  const detail = seededDetail(lead);
  return withExtras(lead, {
    ...detail,
    ...noteSummaryOf(lead.id, userId),
    is_in_showroom: lead.is_in_showroom,
  });
};
