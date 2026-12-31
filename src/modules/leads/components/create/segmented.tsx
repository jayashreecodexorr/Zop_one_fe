import { cn } from '@/shared/utils/cn';
import { FormRow } from './form-field';
import type { SegmentedProps } from './lead-create.types';

/** One choice from a few, side by side; a click on the chosen one empties it. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <FormRow label={label}>
      <div
        role="radiogroup"
        aria-label={label}
        className="border-line divide-line flex h-9 divide-x overflow-hidden rounded-md border"
      >
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(isSelected ? '' : option.value)}
              className={cn(
                'flex-1 text-compact font-medium -outline-offset-2',
                isSelected ? 'bg-primary text-white' : 'bg-white hover:bg-slate-50',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </FormRow>
  );
}
