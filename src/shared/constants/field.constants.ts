/** A form field with its label on the left, as in a record form; stacked on phones. */
export const INLINE_FIELD = {
  ROW: 'sm:grid sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-start sm:gap-x-4 sm:gap-y-1',
  LABEL: 'sm:pt-2.5 sm:text-right sm:text-compact sm:font-normal sm:text-slate-600',
  ERROR: 'sm:col-start-2',
} as const;
