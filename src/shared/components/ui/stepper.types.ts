import type { SelectOption } from '../../types/common.types';

/** current: the open step of a wizard; skipped: passed without being done. */
export type StepState = 'done' | 'current' | 'skipped' | 'pending';

interface LineStep extends SelectOption<string> {
  state: StepState;
  /** Shown with the name when the mouse is on the step, for example when it was done. */
  hint?: string | undefined;
  /** Makes the dot a button, for a step that people tick. */
  onClick?: (() => void) | undefined;
}

export interface StepLineProps {
  steps: readonly LineStep[];
  label?: string | undefined;
  /** Compact shows only the dots, for table rows. */
  variant?: 'compact' | 'labelled';
}

export interface StepperProps<T extends string> {
  steps: readonly SelectOption<T>[];
  current: T;
}

export interface StepDotProps {
  state: StepState;
  isCompact: boolean;
}
