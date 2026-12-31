import type { JourneyStep } from '@/modules/leads';
import type { BoardStage } from '@/modules/opportunities';
import type { MockLead } from '../mocks.types';

/** The journey of the demo dealership; a real one has its own steps in the database. */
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

/** The demo leads did every step up to theirs; an appointment that is gone can be booked again. */
export const demoJourneyOf = (lead: MockLead): JourneyStep[] => {
  const reached = stepIndex(lead.journey_stage);
  return DEMO_STEPS.map((step, index) => {
    const isGone = step.code === 'appointment' && index === reached && !lead.appointment;
    return { ...step, is_manual: false, state: index <= reached && !isGone ? 'done' : 'pending' };
  });
};

export const demoColumnsOf = (countOf: (stage: string) => number): BoardStage[] =>
  DEMO_COLUMNS.map((column) => ({ ...column, is_manual: false, count: countOf(column.stage) }));
