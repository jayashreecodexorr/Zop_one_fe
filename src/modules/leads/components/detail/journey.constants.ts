import type { JourneyStage } from '../../leads.types';

export const JOURNEY_TEXT = {
  NEXT_STEP: 'Next step',
  HISTORY: 'Journey history',
  NOT_YET: 'Not yet',
  NOW: 'Now',
  BY: 'by',
  CLOSED: 'This lead is closed. Reopen it to move on.',
  SET_NEXT: 'Set next action',
  MARK_DONE: 'Mark done',
  MOVE_TO: 'Move to',
  MOVED: 'Journey moved.',
} as const;

/** What moves the lead from each step to the next one. */
export const NEXT_STEP_HINTS: Readonly<Record<JourneyStage, string>> = {
  created: 'Reach the customer. A call, message or email ticked done moves the lead to Contacted.',
  contacted: 'Book an appointment. The lead moves to Appt. and a call to confirm is planned.',
  appointment: 'Check the customer in when they arrive. The lead moves to Visit.',
  visit: 'At check out, tick the test drive and the numbers, or move on by hand.',
  test_drive: 'Send a quote from the Vehicles tab, or move to Numbers by hand.',
  numbers: 'When the customer buys, mark the lead as sold.',
  sold: 'Sold. The journey is complete.',
};
