import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { StepDotProps, StepperProps } from './ui.types';

const DOT_STATES = {
  done: 'border-success bg-success text-white',
  current: 'border-success bg-white ring-2 ring-success-soft',
  upcoming: 'border-slate-200 bg-slate-200',
} as const;

function StepDot({ state, isCompact }: StepDotProps) {
  return (
    <span
      className={cn(
        'relative z-1 flex shrink-0 items-center justify-center rounded-full border-2',
        isCompact ? 'size-3.5' : 'size-4.5',
        DOT_STATES[state],
      )}
    >
      {state === 'done' && <Check size={isCompact ? 9 : 11} strokeWidth={3} />}
    </span>
  );
}

/** Journey dots. When the current step is the last one, the journey is complete. */
export function Stepper<T extends string>({
  steps,
  current,
  variant = 'labelled',
}: StepperProps<T>) {
  const isCompact = variant === 'compact';
  const currentIndex = steps.findIndex((step) => step.value === current);
  const isComplete = currentIndex === steps.length - 1;

  return (
    <ol
      aria-label={steps[currentIndex]?.label}
      className={cn('isolate flex', isCompact ? 'w-28' : 'w-full')}
    >
      {steps.map((step, index) => {
        const isDone = index < currentIndex || isComplete;
        const state = isDone ? 'done' : index === currentIndex ? 'current' : 'upcoming';
        return (
          <li
            key={step.value}
            title={step.label}
            className="relative flex flex-1 flex-col items-center gap-1.5"
          >
            {index > 0 && (
              <span
                className={cn(
                  'absolute right-1/2 h-0.5 w-full',
                  isCompact ? 'top-[6px]' : 'top-[8px]',
                  index <= currentIndex ? 'bg-success' : 'bg-line',
                )}
              />
            )}
            <StepDot state={state} isCompact={isCompact} />
            {!isCompact && (
              <span
                className={cn(
                  'text-center text-[10px] leading-tight tracking-tighter whitespace-nowrap',
                  index <= currentIndex ? 'text-ink font-medium' : 'text-slate-600',
                )}
              >
                {step.label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
