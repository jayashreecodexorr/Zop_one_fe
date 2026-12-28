import { JOURNEY_STEPS } from '../../leads.constants';
import type { LeadDetail } from '../../leads.types';
import type { JourneyRow } from './lead-detail.types';
import { LEAD_EVENTS } from './lead-flow.constants';

/**
 * Every step of the journey with when it was reached, by whom and how: the work saved in the
 * same moment by the same person (for example "Appointment booked: Test Drive").
 */
export const journeyRowsOf = ({ journey_stage: journeyStage, log }: LeadDetail): JourneyRow[] => {
  const current = JOURNEY_STEPS.findIndex(({ value }) => value === journeyStage);
  return JOURNEY_STEPS.map(({ value, label }, index) => {
    // Created is the first line of the log; every other step is its latest journey line
    const entry =
      value === 'created'
        ? log.find((item) => item.type === 'status' && item.from === null)
        : log.findLast((item) => item.type === 'journey' && item.stage === value);
    const cause = entry
      ? log.find(
          (item) =>
            item.type === 'event' &&
            item.event !== 'next_action_saved' &&
            item.at === entry.at &&
            item.author === entry.author,
        )
      : undefined;
    const how =
      cause?.type === 'event'
        ? [LEAD_EVENTS[cause.event], cause.detail].filter(Boolean).join(': ')
        : null;
    const state = index < current ? 'done' : index === current ? 'current' : 'next';
    return {
      value,
      label,
      state,
      at: entry?.at ?? null,
      author: entry?.author ?? null,
      how,
    };
  });
};
