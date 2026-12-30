export const JOURNEY_TEXT = {
  NEXT_STEP: 'Next step',
  HISTORY: 'Journey history',
  NOT_YET: 'Not yet',
  NOW: 'Now',
  BY: 'by',
  CLOSED: 'This lead is closed. Reopen it to move on.',
  SET_NEXT: 'Set next action',
  MARK_DONE: 'Mark done',
  SKIPPED: 'Skipped',
  UNDO: 'Undo',
  UNDONE: 'Step is not done any more.',
  TICKED: 'Step marked done.',
  OPEN_VEHICLES: 'Open Vehicles',
  MANUAL_HINT: 'Mark it done here when it is finished.',
  COMPLETE: 'The journey is complete.',
} as const;

/** The work that ticks each step of the CRM; a step the dealership added is marked done by hand. */
export const STEP_HINTS: Readonly<Record<string, string>> = {
  contacted: 'Reach the customer. A call, message or email marked done ticks this step.',
  appointment: 'Book an appointment. A call to confirm it is planned.',
  visit: 'Check the customer in when they arrive.',
  test_drive: 'Save the test drive on the Vehicles tab, or tick it at check out.',
  numbers: 'Send a quote from the Vehicles tab, or tick the numbers at check out.',
  sold: 'When the customer buys, mark the lead as sold.',
};
