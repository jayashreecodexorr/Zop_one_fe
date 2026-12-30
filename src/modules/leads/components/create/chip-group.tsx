import { cn } from '@/shared/utils/cn';
import type { ChipGroupProps } from './lead-create.types';

/** One choice from a few options, shown as chips; a click on the chosen one empties it. */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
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
              'h-8 rounded-lg border px-3 text-sm whitespace-nowrap transition-colors',
              isSelected
                ? 'border-primary text-primary font-semibold'
                : 'border-line text-ink hover:bg-slate-50',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
