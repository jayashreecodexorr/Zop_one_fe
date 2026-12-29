import { describe, expect, it } from 'vitest';
import { fromZoned, toZoned } from '@/shared/utils/time-zone';
import { timeRange, titleOf } from './calendar-format.utils';
import type { CalendarEvent } from './calendar.types';
import { buildDays, daysOf, hoursOf, itemsOf, rangeOf, stepDay } from './calendar.utils';

const TORONTO = 'America/Toronto';
const SETTINGS = {
  timeZone: TORONTO,
  closedWeekdays: [0],
  holidays: [{ date: '2027-01-01', name: "New Year's Day" }],
  salespeople: [],
};
const eventAt = (startsAt: string, endsAt: string, allDay = false): CalendarEvent => ({
  id: startsAt,
  type: 'test_drive',
  title: 'Test drive · Michael Smith',
  startsAt,
  endsAt,
  allDay,
  status: 'confirmed',
  leadId: 'lead-1',
  customerName: 'Michael Smith',
  vehicle: '',
  stockNumber: null,
  phone: '',
  ownerId: null,
  ownerName: null,
  bdcName: null,
});
const daysWith = (now: string, ...events: CalendarEvent[]) => {
  const today = toZoned(now, TORONTO);
  const items = itemsOf(events, TORONTO, Date.parse(now));
  return { today, days: buildDays(daysOf('week', '2026-12-29'), items, SETTINGS, today.day) };
};

describe('time zones', () => {
  it('goes to the clock of the location and back, also when the clock changes', () => {
    for (const utc of ['2026-12-30T04:30:00.000Z', '2027-03-14T07:30:00.000Z']) {
      expect(fromZoned(toZoned(utc, TORONTO), TORONTO)).toBe(utc);
    }
    expect(toZoned('2026-12-30T04:30:00Z', TORONTO)).toEqual({ day: '2026-12-29', minutes: 1410 });
    expect(rangeOf(['2027-03-14'], TORONTO)).toEqual({
      from: '2027-03-14T05:00:00.000Z',
      to: '2027-03-15T04:00:00.000Z',
    });
  });
});

describe('titles and steps', () => {
  it('names one month, or both', () => {
    expect(titleOf('week', '2026-12-16')).toBe('December 2026');
    expect(titleOf('week', '2026-12-29')).toBe('Dec 2026 – Jan 2027');
    expect(titleOf('week', '2026-10-01')).toBe('Sep – Oct 2026');
  });

  it('steps by the view', () => {
    expect(stepDay('week', '2026-12-29', 1)).toBe('2027-01-05');
    expect(stepDay('month', '2027-01-31', 1)).toBe('2027-02-01');
    expect(stepDay('month', '2027-01-31', -1)).toBe('2026-12-01');
  });
});

describe('days', () => {
  it('puts events on the day of the location and closes Sundays and holidays', () => {
    const { days } = daysWith(
      '2026-12-29T15:00:00Z',
      eventAt('2026-12-30T01:00:00Z', '2026-12-30T02:00:00Z'),
    );
    expect(days.map(({ timed }) => timed.length)).toEqual([0, 0, 1, 0, 0, 0, 0]);
    expect(days.map(({ isClosed }) => isClosed)).toEqual([
      true,
      false,
      false,
      false,
      false,
      true,
      false,
    ]);
    expect(days.filter(({ isToday }) => isToday).map(({ day }) => day)).toEqual(['2026-12-29']);
  });

  it('knows what is over and writes the time as Google does', () => {
    const items = itemsOf(
      [
        eventAt('2026-12-29T15:00:00Z', '2026-12-29T16:00:00Z'),
        eventAt('2026-12-29T16:30:00Z', '2026-12-29T17:30:00Z'),
      ],
      TORONTO,
      Date.parse('2026-12-29T16:00:00Z'),
    );
    expect(items.map(({ isPast }) => isPast)).toEqual([true, false]);
    expect(items.map(timeRange)).toEqual(['10 – 11 AM', '11:30 AM – 12:30 PM']);
  });

  it('shows 8 AM to 9 PM, and more only when something is outside', () => {
    const day = daysWith('2026-12-29T15:00:00Z');
    expect(hoursOf(day.days, day.today.minutes)).toEqual({ from: 8, to: 21 });
    const night = daysWith('2026-12-30T04:30:00Z');
    expect(hoursOf(night.days, night.today.minutes)).toEqual({ from: 8, to: 24 });
    const otherWeek = daysWith('2026-12-10T04:30:00Z');
    expect(hoursOf(otherWeek.days, otherWeek.today.minutes)).toEqual({ from: 8, to: 21 });
  });
});
