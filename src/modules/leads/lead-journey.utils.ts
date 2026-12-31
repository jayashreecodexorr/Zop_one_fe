import type { AutoRule } from '@/modules/pipelines';
import type { JourneyStage, JourneyStep } from './lead-journey.types';

/** The work each rule waits for, as the log, the dates and the buttons of a lead name it. */
export const WORK_OF_RULE: Readonly<Record<AutoRule, JourneyStage>> = {
  lead_created: 'created',
  first_contact: 'contacted',
  appointment_booked: 'appointment',
  customer_checked_in: 'visit',
  test_drive_completed: 'test_drive',
  quote_presented: 'numbers',
  marked_as_sold: 'sold',
};

/** The dealership names its stages itself, so the work is found by the rule and not by the name. */
export const workOf = ({ code, auto_rule: rule }: Pick<JourneyStep, 'code' | 'auto_rule'>) =>
  rule ? WORK_OF_RULE[rule] : code;
