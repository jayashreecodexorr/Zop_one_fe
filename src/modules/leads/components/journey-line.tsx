import { StepLine } from '@/shared/components/ui/stepper';
import { formatDateTime } from '@/shared/utils/format-date';
import { milestoneOf } from '../lead-milestones.utils';
import type { JourneyLineProps } from '../leads.types';

/** The journey of a lead as the backend knows it. Every lead is created, so a list leaves that dot out. */
export function JourneyLine({
  journey,
  milestones,
  variant = 'labelled',
  onTick,
}: JourneyLineProps) {
  const reachedOn = (code: string) => {
    const at = milestoneOf(milestones, code);
    return at ? formatDateTime(at) : undefined;
  };
  const steps = variant === 'compact' ? journey.filter(({ code }) => code !== 'created') : journey;
  return (
    <StepLine
      label={journey.findLast(({ state }) => state === 'done')?.label}
      steps={steps.map((step) => ({
        value: step.code,
        label: step.label,
        state: step.state,
        hint: reachedOn(step.code),
        onClick: onTick && step.is_manual ? () => onTick(step) : undefined,
      }))}
      variant={variant}
    />
  );
}
