import type { PurchaseType } from '@/modules/leads';
import type { SelectOption } from '@/shared/types/common.types';
import type { AutoRule, StageColour, StageColourLook, StageType } from './pipelines.types';

/** Class of the dot of each colour, in the order of the colour picker. */
export const STAGE_COLOURS: Readonly<Record<StageColour, StageColourLook>> = {
  grey: { label: 'Grey', dot: 'bg-status-grey' },
  blue: { label: 'Blue', dot: 'bg-status-blue' },
  violet: { label: 'Violet', dot: 'bg-status-violet' },
  amber: { label: 'Amber', dot: 'bg-status-yellow' },
  green: { label: 'Green', dot: 'bg-status-green' },
  sky: { label: 'Sky', dot: 'bg-status-sky' },
  indigo: { label: 'Indigo', dot: 'bg-status-indigo' },
  dark_green: { label: 'Dark green', dot: 'bg-success' },
  red: { label: 'Red', dot: 'bg-status-red' },
};
export const COLOUR_KEYS = [
  'grey',
  'blue',
  'violet',
  'amber',
  'green',
  'sky',
  'indigo',
  'dark_green',
  'red',
] as const satisfies readonly StageColour[];

/** The work that ticks a stage; the list is fixed. */
export const STAGE_AUTO_RULES: Readonly<Record<AutoRule, string>> = {
  lead_created: 'Lead is created',
  first_contact: 'First reply or connected call',
  appointment_booked: 'Appointment is booked',
  customer_checked_in: 'Customer is checked in',
  test_drive_completed: 'Test drive is completed',
  quote_presented: 'Quote is presented',
  marked_as_sold: 'Lead is marked as sold',
};

export const STAGE_TYPES: readonly SelectOption<StageType>[] = [
  { value: 'open', label: 'Open' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

export const NO_RULE = 'none';
export const RULE_OPTIONS: readonly SelectOption<PurchaseType | typeof NO_RULE>[] = [
  { value: NO_RULE, label: 'No purchase type' },
  { value: 'finance', label: 'Finance' },
  { value: 'cash', label: 'Cash' },
  { value: 'undecided', label: 'Undecided' },
];

export const STAGE_ACTIONS = ['Edit', 'Delete'] as const;

export const PIPELINES_TEXT = {
  TITLE: 'Pipelines',
  SUBTITLE: 'Sales steps a lead goes through. Shown as the journey line on each lead.',
  LIST: 'Pipelines',
  LEADS: 'Leads',
  DEFAULT: 'Default',
  STAGES_COUNT: (count: number) => `${count} ${count === 1 ? 'stage' : 'stages'}`,
  LEADS_COUNT: (count: number) => `${count} ${count === 1 ? 'lead' : 'leads'}`,
  NEW: 'New pipeline',
  NOTE: 'Only roles with the permission "Add and change pipelines" can edit them. Changes apply to new and existing leads in this pipeline.',
  DUPLICATE: 'Duplicate',
  COPY: 'copy',
  DELETE: 'Delete',
  DELETE_TITLE: 'Delete pipeline',
  DELETE_HINT: 'will be deleted.',
  MOVE_HINT: 'of it must move to another pipeline first. Each keeps the work it has done.',
  MOVE_TO: 'Move leads to',
  CHOOSE: 'Choose a pipeline',
  DEFAULT_LOCKED: 'Make another pipeline the default before you delete this one.',
  DELETED: 'Pipeline deleted',
  NAME: 'Pipeline name',
  USED_FOR: 'Used for',
  IS_DEFAULT: 'Default for new leads',
  DEFAULT_YES: 'Yes, when no other pipeline fits',
  DEFAULT_NO: 'No',
  RULE: 'New leads with purchase type',
  PREVIEW: 'Preview on the lead page',
  STAGES: 'Stages',
  STAGE: 'Stage',
  TYPE: 'Type',
  TICKS_WHEN: 'Ticks when',
  AUTO: 'Auto',
  MANUAL: 'Manual · staff ticks it',
  NO_STAGES: 'No stages yet. Add the first one; new leads start there.',
  MANUAL_LOST: 'Manual · with reason',
  ADD_STAGE: 'Add stage',
  STAGE_NAME: 'Stage name',
  COLOUR: 'Colour',
  ADD: 'Add',
  DONE: 'Done',
  ACTIONS: 'Actions of',
  UNSAVED: 'Unsaved changes',
  SAVE: 'Save changes',
  SAVED: 'Pipeline saved',
} as const;

export const PIPELINE_ERRORS = {
  NAME: 'Enter a pipeline name',
  NAME_TAKEN: 'Another pipeline has this name',
  STAGE_NAME: 'Enter a stage name',
  STAGE_TAKEN: 'Another stage has this name',
  NO_STAGES: 'Add at least one stage',
} as const;

/** The work that is the sale itself. */
export const SALE_RULE: AutoRule = 'marked_as_sold';

export const MANUAL_TICK = 'manual';
/** What can tick a stage, as the stage form offers it. */
export const TICK_OPTIONS: readonly SelectOption<AutoRule | typeof MANUAL_TICK>[] = [
  { value: MANUAL_TICK, label: PIPELINES_TEXT.MANUAL },
  { value: 'lead_created', label: STAGE_AUTO_RULES.lead_created },
  { value: 'first_contact', label: STAGE_AUTO_RULES.first_contact },
  { value: 'appointment_booked', label: STAGE_AUTO_RULES.appointment_booked },
  { value: 'customer_checked_in', label: STAGE_AUTO_RULES.customer_checked_in },
  { value: 'test_drive_completed', label: STAGE_AUTO_RULES.test_drive_completed },
  { value: 'quote_presented', label: STAGE_AUTO_RULES.quote_presented },
  { value: 'marked_as_sold', label: STAGE_AUTO_RULES.marked_as_sold },
];
