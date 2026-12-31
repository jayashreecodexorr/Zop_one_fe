import type { BoardStage } from '@/modules/opportunities';

/** The work a demo lead can do, in order; the stages of its pipeline tick by it. */
export const DEMO_STEPS = [
  { code: 'created', label: 'Created' },
  { code: 'contacted', label: 'Contacted' },
  { code: 'appointment', label: 'Appt.' },
  { code: 'visit', label: 'Visit' },
  { code: 'test_drive', label: 'Test Drive' },
  { code: 'numbers', label: 'Numbers' },
  { code: 'sold', label: 'Sold' },
] as const;

/** The columns of the demo board. */
export const DEMO_COLUMNS = [
  { stage: 'created', label: 'Created' },
  { stage: 'contacted', label: 'Contacted' },
  { stage: 'appointment', label: 'Appt.' },
  { stage: 'visit', label: 'Visit / Test Drive' },
  { stage: 'numbers', label: 'Numbers' },
] as const;

export const stepIndex = (stage: string): number =>
  DEMO_STEPS.findIndex(({ code }) => code === stage);

export const demoColumnsOf = (countOf: (stage: string) => number): BoardStage[] =>
  DEMO_COLUMNS.map((column) => ({ ...column, is_manual: false, count: countOf(column.stage) }));
