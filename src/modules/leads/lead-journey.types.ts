import type { LeadMilestones } from './lead-profile.types';

/** A code of the journey steps of the dealership, for example visit. */
export type JourneyStage = string;

/** One step of the journey of the dealership, with its state on one lead. */
export interface JourneyStep {
  code: JourneyStage;
  label: string;
  /** done: the work happened; skipped: the lead is past it without it. */
  state: 'done' | 'skipped' | 'pending';
  /** A step the dealership added: people tick it. The CRM ticks the others by the work. */
  is_manual: boolean;
}

export interface JourneyLineProps {
  journey: readonly JourneyStep[];
  /** Adds to every step the day it was reached first. */
  milestones?: LeadMilestones | undefined;
  /** Compact shows only the dots, for table rows. */
  variant?: 'compact' | 'labelled';
  /** Ticks or unticks a step the dealership added; without it the line only shows. */
  onTick?: ((step: JourneyStep) => void) | undefined;
}
