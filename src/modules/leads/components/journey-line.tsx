import { StepLine } from '@/shared/components/ui/stepper';
import { formatDateTime } from '@/shared/utils/format-date';
import { workOf } from '../lead-journey.utils';
import { milestoneOf } from '../lead-milestones.utils';
import type { JourneyLineProps, JourneyStep } from '../leads.types';

/** The journey of a lead as the backend knows it. Every lead is created, so a list leaves that dot out. */
export function JourneyLine({
  journey,
  milestones,
  variant = 'labelled',
  onTick,
}: JourneyLineProps) {
  const reachedOn = (step: JourneyStep) => {
    const at = milestoneOf(milestones, workOf(step));
    return at ? formatDateTime(at) : undefined;
  };
  const steps =
    variant === 'compact' ? journey.filter((step) => workOf(step) !== 'created') : journey;
  return (
    <StepLine
      label={journey.findLast(({ state }) => state === 'done')?.label}
      steps={steps.map((step) => ({
        value: step.code,
        label: step.label,
        state: step.state,
        hint: reachedOn(step),
        onClick: onTick && step.is_manual ? () => onTick(step) : undefined,
      }))}
      variant={variant}
    />
  );
}
