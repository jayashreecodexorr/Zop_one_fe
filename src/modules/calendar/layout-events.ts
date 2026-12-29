import { MAX_COLUMNS } from './calendar.constants';
import type { DayLayout, HiddenItems, PlacedItem, TimeSpan } from './calendar.types';

const overlaps = (a: TimeSpan, b: TimeSpan): boolean => a.start < b.end && b.start < a.end;

/** Splits events, in order of start, into groups that share no time with each other. */
const clustersOf = <T extends TimeSpan>(items: readonly T[]): T[][] => {
  const clusters: T[][] = [];
  let end = Number.NEGATIVE_INFINITY;
  for (const item of items) {
    const current = clusters.at(-1);
    if (current && item.start < end) current.push(item);
    else clusters.push([item]);
    end = Math.max(end, item.end);
  }
  return clusters;
};

/** Each event takes the first column that is free again. */
const packColumns = <T extends TimeSpan>(cluster: readonly T[]): T[][] => {
  const columns: T[][] = [];
  for (const item of cluster) {
    const free = columns.find((column) => (column.at(-1)?.end ?? 0) <= item.start);
    if (free) free.push(item);
    else columns.push([item]);
  }
  return columns;
};

/**
 * With too many columns, the last visible one takes everything from there on: an event that stands
 * alone at its time is shown, several at the same time go behind a "+N more" chip.
 */
const foldLast = <T extends TimeSpan>(columns: T[][], limit: number) => {
  const last = limit - 1;
  const rest = columns
    .slice(last)
    .flat()
    .sort((a, b) => a.start - b.start);
  const groups = clustersOf(rest);
  return {
    visible: [
      ...columns.slice(0, last),
      groups.flatMap((group) => (group.length === 1 ? group : [])),
    ],
    hidden: groups
      .filter((group) => group.length > 1)
      .map((items): HiddenItems<T> => ({
        start: items[0]?.start ?? 0,
        column: last,
        columns: limit,
        items,
      })),
  };
};

/** Free columns to the right of an event, so it can grow into them. */
const spanOf = <T extends TimeSpan>(item: T, column: number, busy: readonly TimeSpan[][]) => {
  let next = column + 1;
  while (next < busy.length && !busy[next]?.some((other) => overlaps(item, other))) next += 1;
  return next - column;
};

/** Places the events of one day side by side where they overlap, as Google Calendar does. */
export const layoutEvents = <T extends TimeSpan>(
  events: readonly T[],
  limit = MAX_COLUMNS,
): DayLayout<T> => {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end);
  const placed: PlacedItem<T>[] = [];
  const hidden: HiddenItems<T>[] = [];
  for (const cluster of clustersOf(sorted)) {
    const packed = packColumns(cluster);
    const folded = packed.length > limit ? foldLast(packed, limit) : undefined;
    const visible = folded?.visible ?? packed;
    const chips = folded?.hidden ?? [];
    hidden.push(...chips);
    const busy: TimeSpan[][] = visible.map((column, index) => [
      ...column,
      ...(index === limit - 1 ? chips.flatMap(({ items }) => items) : []),
    ]);
    visible.forEach((column, index) => {
      for (const item of column) {
        placed.push({
          item,
          column: index,
          span: spanOf(item, index, busy),
          columns: visible.length,
        });
      }
    });
  }
  return { placed, hidden };
};
