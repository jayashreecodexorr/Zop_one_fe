import type { AutoRule } from '@/modules/pipelines';
import type { LeadMilestones } from './lead-profile.types';

/** The id of a stage of the lead's pipeline, or the work it stands for, for example visit. */
export type JourneyStage = string;

/** One stage of the lead's pipeline, with its state on the lead. */
export interface JourneyStep {
  code: JourneyStage;
  label: string;
  /** done: the work happened; skipped: the lead is past it without it. */
  state: 'done' | 'skipped' | 'pending';
  /** People tick it. The CRM ticks the others by the work. */
  is_manual: boolean;
  /** The work that ticks it; absent until the backend has pipelines. */
  auto_rule?: AutoRule | null;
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
