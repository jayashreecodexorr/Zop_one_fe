import { Check, Minus } from 'lucide-react';
import { STEP_TEXT } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import type { StepDotProps, StepLineProps, StepperProps, StepState } from './stepper.types';

const DOT_STATES: Readonly<Record<StepState, string>> = {
  done: 'border-success bg-success text-white',
  current: 'border-success bg-white',
  skipped: 'border-slate-300 bg-slate-300 text-white',
  pending: 'border-slate-300 bg-white',
};
/** Labels stay on one line up to this many steps; more steps wrap theirs. */
const ONE_LINE_STEPS = 7;

function StepDot({ state, isCompact }: StepDotProps) {
  const Icon = state === 'done' ? Check : state === 'skipped' ? Minus : null;
  return (
    <span
      className={cn(
        'relative z-1 flex shrink-0 items-center justify-center rounded-full border-2',
        isCompact ? 'size-3.5' : 'size-4.5',
        DOT_STATES[state],
      )}
    >
      {Icon && <Icon size={isCompact ? 9 : 11} strokeWidth={3} />}
    </span>
  );
}

/** Steps as dots on a line, each with its own state: done, skipped or not yet. */
export function StepLine({ steps, label, variant = 'labelled' }: StepLineProps) {
  const isCompact = variant === 'compact';
  const reached = steps.findLastIndex(({ state }) => state !== 'pending');

  return (
    <ol aria-label={label} className={cn('isolate flex', isCompact ? 'w-28' : 'w-full')}>
      {steps.map((step, index) => (
        <li
          key={step.value}
          title={[step.label, STEP_TEXT[step.state], step.hint, step.onClick && STEP_TEXT.click]
            .filter(Boolean)
            .join(' – ')}
          className="relative flex flex-1 flex-col items-center gap-1.5"
        >
          {index > 0 && (
            <span
              className={cn(
                'absolute right-1/2 h-0.5 w-full',
                isCompact ? 'top-[6px]' : 'top-[8px]',
                index <= reached ? 'bg-success' : 'bg-line',
              )}
            />
          )}
          {step.onClick ? (
            <button
              type="button"
              aria-label={step.label}
              aria-pressed={step.state === 'done'}
              onClick={step.onClick}
              className="relative z-1 rounded-full hover:ring-2 hover:ring-slate-300"
            >
              <StepDot state={step.state} isCompact={isCompact} />
            </button>
          ) : (
            <StepDot state={step.state} isCompact={isCompact} />
          )}
          {!isCompact && (
            <span
              className={cn(
                'text-center text-micro leading-tight tracking-tighter',
                steps.length <= ONE_LINE_STEPS && 'whitespace-nowrap',
                step.state === 'done' || step.state === 'current'
                  ? 'text-ink font-medium'
                  : 'text-slate-600',
              )}
            >
              {step.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Steps done one after the other, for a wizard. The last step completes it. */
export function Stepper<T extends string>({ steps, current }: StepperProps<T>) {
  const currentIndex = steps.findIndex((step) => step.value === current);
  const isComplete = currentIndex === steps.length - 1;
  const stateOf = (index: number): StepState => {
    if (index < currentIndex || isComplete) return 'done';
    return index === currentIndex ? 'current' : 'pending';
  };
  return (
    <StepLine
      label={steps[currentIndex]?.label}
      steps={steps.map((step, index) => ({ ...step, state: stateOf(index) }))}
    />
  );
}
