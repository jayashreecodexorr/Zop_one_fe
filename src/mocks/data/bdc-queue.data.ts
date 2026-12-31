import type { QueueItem } from '@/modules/bdc-queue';
import type { UserSummary } from '@/shared/types/user.types';
import { dayFromToday } from '../mock-utils';
import type { MockLead, MockQueueEntry, QueueSeed } from '../mocks.types';
import { LEADS } from './leads.data';
import { LOCATIONS } from './locations.data';
import { USERS } from './users.data';
import { vehicleByName } from './vehicles.data';

export const MAX_ATTEMPTS = 3;
const HOUR_MS = 60 * 60 * 1000;
const HOURS_IN_DAY = 24;

/** Sam's queue of the brief: 9 leads. */
const SAM_QUEUE: QueueSeed[] = [
  ['Anthony Russo', 'new', 1, 1, null],
  ['Omar Haddad', 'new', 2, 1, null],
  ['James Brown', 'overdue', 26, 1, null],
  ['Grace Liu', 'retry', 20, 2, '11:30'],
  ['Sarah Carter', 'stale', 5 * HOURS_IN_DAY, 1, null],
  ['Robert Patel', 'today', 4, 1, null],
  ['Natalie Green', 'new', 3, 1, null],
  ['Tyler Adams', 'retry', 22, 1, '14:00'],
  ['Hannah Baker', 'today', 5, 1, null],
];

const INQUIRIES: Readonly<Record<MockLead['source_id'], string>> = {
  website: 'Is this vehicle still available? I would like to book a test drive this week.',
  meta_ads: 'Interested in the December finance offer. What would the payments be?',
  google_ads: 'Do you have this model in another colour? Looking to buy soon.',
  walk_in: 'Came in to look at the vehicle; wants a call back with numbers.',
  phone_up: 'Called about trade-in value for a 2019 Corolla.',
  referral: 'Referred by a friend who bought here last month.',
  autotrader: 'Saw this vehicle on AutoTrader. Is the price firm?',
  cargurus: 'Found this on CarGurus. Can I see it this weekend?',
  other: 'Would like more details about this vehicle.',
};

/** Hours before now. */
const hoursAgo = (hours: number): string => new Date(Date.now() - hours * HOUR_MS).toISOString();

const taken = new Set<string>();

const entryOf = (
  [name, reason, hours, attempt, retry]: QueueSeed,
  worker: UserSummary,
): MockQueueEntry[] => {
  const isFree = (item: MockLead) =>
    item.store_id === LOCATIONS.brampton.id &&
    item.status_code !== 'bought_elsewhere' &&
    item.status_code !== 'junk_lead' &&
    !taken.has(item.id);
  // A name the seed does not have takes another open lead of the BDC
  const lead =
    LEADS.find((item) => item.name === name && isFree(item)) ??
    LEADS.find((item) => item.owner?.id === worker.id && isFree(item));
  if (lead) taken.add(lead.id);
  return lead
    ? [
        {
          lead_id: lead.id,
          worker,
          reason,
          since: hoursAgo(hours),
          attempt,
          retry_at: retry && dayFromToday(0, retry),
        },
      ]
    : [];
};

/** Devin's own queue: his newest untouched leads and leads that wait too long, none of them in Sam's queue. */
const devinQueue = (taken: MockQueueEntry[]): MockQueueEntry[] => {
  const mine = LEADS.filter(
    (lead) =>
      lead.owner?.id === USERS.devin.id &&
      lead.status_code !== 'bought_elsewhere' &&
      lead.status_code !== 'junk_lead' &&
      !taken.some(({ lead_id: leadId }) => leadId === lead.id),
  );
  const fresh = mine.filter((lead) => lead.journey_stage === 'created').slice(0, 3);
  const waiting = mine.filter((lead) => lead.next_action?.is_overdue && !fresh.includes(lead));
  const late = [
    ...waiting,
    ...mine.filter((lead) => !fresh.includes(lead) && !waiting.includes(lead)),
  ];
  return [
    ...fresh.map((lead, index): MockQueueEntry => ({
      lead_id: lead.id,
      worker: USERS.devin,
      reason: 'new',
      since: hoursAgo(index + 1),
      attempt: 1,
      retry_at: null,
    })),
    ...late.slice(0, 6).map((lead, index): MockQueueEntry => ({
      lead_id: lead.id,
      worker: USERS.devin,
      reason: 'overdue',
      since: hoursAgo(20 + index * 6),
      attempt: 1,
      retry_at: null,
    })),
  ];
};

const SAM_ENTRIES = SAM_QUEUE.flatMap((seed) => entryOf(seed, USERS.sam));

/** One queue per lead: a lead is never in two people's queues. */
export const QUEUE: MockQueueEntry[] = [...SAM_ENTRIES, ...devinQueue(SAM_ENTRIES)];

/** The entry with the lead's contact details, as GET /bdc-queue answers. */
export const queueItemOf = (entry: MockQueueEntry): QueueItem[] => {
  const lead = LEADS.find((item) => item.id === entry.lead_id);
  if (!lead) return [];
  const vehicleName = lead.vehicles[0];
  const vehicle = vehicleName ? vehicleByName(vehicleName) : null;
  const location = Object.values(LOCATIONS).find(({ id }) => id === lead.store_id);
  return [
    {
      ...entry,
      customer: lead.name,
      phone: lead.phone,
      email: lead.email,
      source_id: lead.source_id,
      location: location?.name ?? '',
      vehicle: vehicleName
        ? {
            name: vehicleName,
            stock_number: vehicle?.stock_number ?? null,
            price: vehicle?.advertised_price ?? null,
          }
        : null,
      inquiry: INQUIRIES[lead.source_id] ?? '',
      owner: lead.owner,
      max_attempts: MAX_ATTEMPTS,
    },
  ];
};

export const queueLocationOf = (entry: MockQueueEntry): string =>
  LEADS.find((item) => item.id === entry.lead_id)?.store_id ?? '';
