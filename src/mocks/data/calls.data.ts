import type { CallKpis, CallLog } from '@/modules/calls';
import type { CallSeed } from '../mocks.types';
import { LEADS } from './leads.data';
import { USERS } from './users.data';

const MINUTE_MS = 60 * 1000;
const ACTIVE_SECONDS = 134;
const MISSED_NUMBER = '+1 (647) 555-0182';

/** The calls of the brief, newest first; Michael Smith's call is going on. */
const SEEDS: CallSeed[] = [
  ['Michael Smith', 'outbound', 'in_progress', 0, 0, null],
  ['Grace Liu', 'inbound', 'completed', 245, 12, 'Appointment booked'],
  [null, 'inbound', 'missed', 0, 25, null],
  ['James Brown', 'outbound', 'voicemail', 32, 41, 'Left voicemail'],
  ['Daniel Thomas', 'inbound', 'completed', 108, 68, 'Reached'],
  ['Barbara Jones', 'outbound', 'completed', 370, 95, 'Reached'],
];

const minutesAgo = (minutes: number, seconds = 0): string =>
  new Date(Date.now() - minutes * MINUTE_MS - seconds * 1000).toISOString();

export const CALLS: CallLog[] = SEEDS.map(
  ([customer, direction, status, seconds, minutes, outcome], index) => {
    const lead = customer ? LEADS.find((item) => item.name === customer) : undefined;
    return {
      id: `call-${index + 1}`,
      lead_id: lead?.id ?? null,
      customer,
      number: lead?.phone ?? MISSED_NUMBER,
      direction,
      status,
      duration_seconds: seconds,
      started_at: minutesAgo(minutes, status === 'in_progress' ? ACTIVE_SECONDS : 0),
      outcome,
      vehicle: lead?.vehicles[0] ?? null,
      agent: USERS.devin,
    };
  },
);

/** The counts of the brief for today; calls made in the demo are added to them. */
export const CALL_KPIS: CallKpis = {
  calls_today: 24,
  inbound: 9,
  missed: 2,
  avg_talk_seconds: 222,
};
