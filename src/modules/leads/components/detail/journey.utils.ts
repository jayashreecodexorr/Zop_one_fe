import type { JourneyStage, JourneyStep, LeadDetail } from '../../leads.types';
import { workOf } from '../../lead-journey.utils';
import { milestoneOf } from '../../lead-milestones.utils';
import type { JourneyRow } from './lead-detail.types';
import { LEAD_EVENTS } from './lead-flow.constants';

export const isStepDone = ({ journey }: LeadDetail, step: JourneyStage): boolean =>
  journey.some((item) => workOf(item) === step && item.state === 'done');

/** The first step the lead has still to do; undefined when the journey is complete. */
export const nextStepOf = ({ journey }: LeadDetail): JourneyStep | undefined =>
  journey.find(({ state }) => state === 'pending');

/**
 * Every step of the journey with when it was reached, by whom and how: the work saved in the
 * same moment by the same person (for example "Appointment booked: Test Drive").
 */
export const journeyRowsOf = ({ journey, log, milestones }: LeadDetail): JourneyRow[] =>
  journey.map((step) => {
    const work = workOf(step);
    // Created is the first line of the log; every other step is its latest journey line
    const entry =
      work === 'created'
        ? log.find((item) => item.type === 'status' && item.from === null)
        : log.findLast((item) => item.type === 'journey' && item.stage === work);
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
    return {
      ...step,
      at: entry?.at ?? milestoneOf(milestones, work),
      author: entry?.author ?? null,
      how,
    };
  });
