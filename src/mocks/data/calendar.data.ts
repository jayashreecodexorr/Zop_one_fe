import type {
  CalendarEventStatus,
  CalendarEventType,
  CalendarHoliday,
  CalendarSettings,
} from '@/modules/calendar';
import { addDays } from '@/shared/utils/format-date';
import { fromZoned, toZoned } from '@/shared/utils/time-zone';
import type { CalendarSeed, MockCalendarEvent } from '../calendar.types';
import type { MockLead } from '../mocks.types';
import { buildLeadDetail, LEADS } from './leads.data';
import { USERS } from './users.data';
import { vehicleByName } from './vehicles.data';

const MINUTE_MS = 60_000;
/** Days with events, counted from the real today, so the current week is never empty. */
const FIRST_DAY = -3;
const LAST_DAY = 10;

/** Both demo locations are in the Toronto time zone and closed on Sunday. */
const TIME_ZONE = 'America/Toronto';
const CLOSED_WEEKDAYS = [0];
const SALES = [USERS.devin, USERS.laura, USERS.vivek];

/** The day and time now at the locations. */
const NOW = toZoned(new Date().toISOString(), TIME_ZONE);

const FIXED_HOLIDAYS = [
  ['01-01', "New Year's Day"],
  ['07-01', 'Canada Day'],
  ['12-25', 'Christmas Day'],
  ['12-26', 'Boxing Day'],
] as const;
const YEAR = Number(NOW.day.slice(0, 4));
const HOLIDAYS: CalendarHoliday[] = [YEAR - 1, YEAR, YEAR + 1].flatMap((year) =>
  FIXED_HOLIDAYS.map(([date, name]) => ({ date: `${year}-${date}`, name })),
);

export const CALENDAR_SETTINGS: CalendarSettings = {
  timeZone: TIME_ZONE,
  closedWeekdays: CLOSED_WEEKDAYS,
  holidays: HOLIDAYS,
  salespeople: SALES,
};

const LABELS: Readonly<Record<Exclude<CalendarEventType, 'task'>, string>> = {
  showroom_visit: 'Showroom visit',
  appointment: 'Appointment',
  test_drive: 'Test drive',
};

/** Four kinds of days, repeated: quiet, overlapping, and one with four customers at 2 PM. */
const PLANS: readonly (readonly CalendarSeed[])[] = [
  [
    { type: 'showroom_visit', time: '09:30', minutes: 60, owner: 0 },
    { type: 'test_drive', time: '10:00', minutes: 45, owner: 1, status: 'not_confirmed' },
    { type: 'task', time: '11:30', minutes: 30, owner: 0, todo: 'Call back' },
    { type: 'appointment', time: '13:00', minutes: 60, owner: 2 },
    { type: 'test_drive', time: '15:30', minutes: 60, owner: 0 },
    { type: 'showroom_visit', time: '17:00', minutes: 30, owner: 1, status: 'not_confirmed' },
    { type: 'task', time: '', minutes: 0, owner: 1, todo: 'Send brochure to' },
  ],
  [
    { type: 'task', time: '09:00', minutes: 30, owner: 0, todo: 'Email quote to' },
    { type: 'appointment', time: '10:00', minutes: 90, owner: 0 },
    { type: 'showroom_visit', time: '10:30', minutes: 60, owner: 1 },
    { type: 'test_drive', time: '11:00', minutes: 60, owner: 2, status: 'not_confirmed' },
    { type: 'test_drive', time: '14:30', minutes: 45, owner: 0 },
    { type: 'showroom_visit', time: '18:00', minutes: 60, owner: 2 },
  ],
  [
    { type: 'task', time: '', minutes: 0, owner: 0, todo: 'Prepare numbers for' },
    { type: 'test_drive', time: '10:00', minutes: 30, owner: 0 },
    { type: 'appointment', time: '14:00', minutes: 60, owner: 0 },
    { type: 'showroom_visit', time: '14:00', minutes: 60, owner: 1 },
    { type: 'test_drive', time: '14:00', minutes: 45, owner: 2 },
    { type: 'task', time: '14:15', minutes: 30, owner: 1, todo: 'Call back' },
    { type: 'appointment', time: '16:00', minutes: 60, owner: 1, status: 'not_confirmed' },
  ],
  [
    { type: 'appointment', time: '09:00', minutes: 60, owner: 1 },
    { type: 'showroom_visit', time: '11:00', minutes: 45, owner: 0, status: 'not_confirmed' },
    { type: 'task', time: '12:00', minutes: 30, owner: 2, todo: 'Follow up with' },
    { type: 'test_drive', time: '13:30', minutes: 60, owner: 0 },
    { type: 'showroom_visit', time: '13:45', minutes: 60, owner: 2 },
    { type: 'appointment', time: '16:30', minutes: 60, owner: 0 },
  ],
];

const CLOSED_STATUSES: readonly MockLead['status_code'][] = [
  'sold',
  'bought_elsewhere',
  'junk_lead',
];
const LEADS_OF = SALES.map(({ id }) =>
  LEADS.filter(
    ({ owner, status_code: status, vehicles }) =>
      owner?.id === id && vehicles.length > 0 && !CLOSED_STATUSES.includes(status),
  ),
);
const used = SALES.map(() => 0);

/** The next lead of this salesperson, starting again after the last one. */
const nextLead = (owner: number): MockLead | undefined => {
  const leads = LEADS_OF[owner] ?? [];
  const at = used[owner] ?? 0;
  used[owner] = at + 1;
  return leads[at % Math.max(leads.length, 1)];
};

const minutesOf = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** What the server knows about the customer of a lead. */
export const customerOf = (lead: MockLead) => {
  const bdc = buildLeadDetail(lead, '').bdc[0];
  return {
    leadId: lead.id,
    customerName: lead.name,
    phone: lead.phone ?? '',
    locationId: lead.store_id,
    bdcId: bdc?.id ?? null,
    bdcName: bdc?.name ?? null,
  };
};

export const stockOf = (vehicle: string): string | null =>
  vehicleByName(vehicle)?.stock_number ?? null;

export const titleOf = (type: CalendarEventType, customer: string, todo: string): string =>
  type === 'task' ? todo : `${LABELS[type]} · ${customer}`;

let count = 0;
export const nextEventId = (): string => `event-${(count += 1)}`;

/** Once it is over, a booking was visited, or now and then the customer did not come. */
const statusOf = (seed: CalendarSeed, isOver: boolean): CalendarEventStatus | null => {
  if (seed.type === 'task') return null;
  if (isOver) return seed.status === 'not_confirmed' ? 'no_show' : 'checked_in';
  return seed.status ?? 'confirmed';
};

const eventOf = (seed: CalendarSeed, day: string): MockCalendarEvent[] => {
  const lead = nextLead(seed.owner);
  if (!lead) return [];
  const { type, time, owner, todo = '' } = seed;
  const allDay = time === '';
  const startsAt = fromZoned({ day, minutes: minutesOf(time) }, TIME_ZONE);
  const endsAt = allDay
    ? fromZoned({ day: addDays(day, 1), minutes: 0 }, TIME_ZONE)
    : new Date(Date.parse(startsAt) + seed.minutes * MINUTE_MS).toISOString();
  const isOver = Date.parse(endsAt) < Date.now();
  const vehicle = lead.vehicles[0] ?? '';
  return [
    {
      ...customerOf(lead),
      id: nextEventId(),
      type,
      title: titleOf(type, lead.name, `${todo} ${lead.name.split(' ')[0] ?? ''}`),
      startsAt,
      endsAt,
      allDay,
      status: statusOf(seed, isOver),
      vehicle,
      stockNumber: stockOf(vehicle),
      ownerId: SALES[owner]?.id ?? null,
      ownerName: SALES[owner]?.name ?? null,
      ...(type === 'task' && { isDone: isOver && owner !== 1 }),
    },
  ];
};

const isOpenDay = (day: string): boolean =>
  !CLOSED_WEEKDAYS.includes(new Date(`${day}T00:00:00Z`).getUTCDay()) &&
  !HOLIDAYS.some(({ date }) => date === day);

/** From three days ago to ten days ahead; nothing is planned on closed days. */
export const CALENDAR_EVENTS: MockCalendarEvent[] = Array.from(
  { length: LAST_DAY - FIRST_DAY + 1 },
  (_, index) => addDays(NOW.day, FIRST_DAY + index),
)
  .filter(isOpenDay)
  .flatMap((day, index) =>
    (PLANS[index % PLANS.length] ?? []).flatMap((seed) => eventOf(seed, day)),
  );
