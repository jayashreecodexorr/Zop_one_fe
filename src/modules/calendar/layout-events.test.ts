import { describe, expect, it } from 'vitest';
import type { TimeSpan } from './calendar.types';
import { layoutEvents } from './layout-events';

/** "id start-end" in hours, for example "a 9-10.5". */
const spans = (...texts: string[]) =>
  texts.map((text) => {
    const [id = '', times = ''] = text.split(' ');
    const [start = 0, end = 0] = times.split('-').map((hour) => Number(hour) * 60);
    return { id, start, end };
  });

/** "id column+span/columns" of every event shown. */
const placesOf = (...texts: string[]) =>
  layoutEvents(spans(...texts)).placed.map(
    ({ item, column, span, columns }) => `${item.id} ${column}+${span}/${columns}`,
  );
const hiddenOf = (...texts: string[]) =>
  layoutEvents(spans(...texts)).hidden.map(({ items }) => items.map(({ id }) => id).join());

const overlap = (a: TimeSpan, b: TimeSpan) => a.start < b.end && b.start < a.end;

describe('layoutEvents', () => {
  it('gives an event without overlap the whole width', () => {
    expect(placesOf('a 9-10', 'b 10-11')).toEqual(['a 0+1/1', 'b 0+1/1']);
  });

  it('puts overlapping events side by side', () => {
    expect(placesOf('a 9-10', 'b 9.5-10.5')).toEqual(['a 0+1/2', 'b 1+1/2']);
  });

  it('gives the place of a finished event to the next one', () => {
    expect(placesOf('a 9-12', 'b 9-10', 'c 10-11', 'd 11-12')).toEqual([
      'a 0+1/2',
      'b 1+1/2',
      'c 1+1/2',
      'd 1+1/2',
    ]);
  });

  it('lets an event grow into free columns on its right', () => {
    expect(placesOf('a 9-12', 'b 9-10', 'c 9-10', 'd 10-12')).toContain('d 1+2/3');
  });

  it('shows three side by side without a chip', () => {
    expect(hiddenOf('a 9-10', 'b 9-10', 'c 9-10')).toEqual([]);
  });

  it('puts what does not fit behind one chip', () => {
    const events = ['a 9-10', 'b 9-10', 'c 9-10', 'd 9-10', 'e 9.5-10'];
    expect(placesOf(...events)).toEqual(['a 0+1/3', 'b 1+1/3']);
    expect(hiddenOf(...events)).toEqual(['c,d,e']);
  });

  it('shows an event that stands alone in the last column, later in a full group', () => {
    const events = ['a 9-12', 'b 9-12', 'c 9-10', 'd 9-10', 'e 11-12'];
    expect(hiddenOf(...events)).toEqual(['c,d']);
    expect(placesOf(...events)).toContain('e 2+1/3');
  });

  it('never loses an event and never draws two on top of each other', () => {
    let seed = 7;
    const random = (max: number) => (seed = (seed * 16807) % 2147483647) % max;
    for (let round = 0; round < 500; round += 1) {
      const events = Array.from({ length: 1 + random(14) }, (_, id) => {
        const start = 480 + random(48) * 15;
        return { id, start, end: start + 20 + random(8) * 15 };
      });
      const { placed, hidden } = layoutEvents(events);
      const ids = [...placed.map(({ item }) => item), ...hidden.flatMap(({ items }) => items)];
      expect(ids.map(({ id }) => id).sort((a, b) => a - b)).toEqual(events.map(({ id }) => id));
      for (const a of placed) {
        expect(a.columns).toBeLessThanOrEqual(3);
        expect(a.column + a.span).toBeLessThanOrEqual(a.columns);
        for (const b of placed) {
          const sameTime = a !== b && overlap(a.item, b.item);
          const sameWidth = a.column / a.columns < (b.column + b.span) / b.columns - 1e-9;
          const sameWidthBack = b.column / b.columns < (a.column + a.span) / a.columns - 1e-9;
          expect(sameTime && sameWidth && sameWidthBack).toBe(false);
        }
        for (const chip of hidden) {
          const isUnder = a.column + a.span === 3 && chip.items.some((x) => overlap(x, a.item));
          expect(isUnder).toBe(false);
        }
      }
    }
  });
});
