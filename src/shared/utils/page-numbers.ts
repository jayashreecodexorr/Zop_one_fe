const MAX_BUTTONS = 7;
const EDGE = 5;

const range = (first: number, last: number): number[] =>
  Array.from({ length: last - first + 1 }, (_, index) => first + index);

/** Page buttons with null for the gaps, for example 1 2 3 4 5 null 31. */
export const pageNumbers = (page: number, pageCount: number): (number | null)[] => {
  if (pageCount <= MAX_BUTTONS) return range(1, pageCount);
  if (page < EDGE) return [...range(1, EDGE), null, pageCount];
  if (page > pageCount - EDGE + 1) return [1, null, ...range(pageCount - EDGE + 1, pageCount)];
  return [1, null, ...range(page - 1, page + 1), null, pageCount];
};
