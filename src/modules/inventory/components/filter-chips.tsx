import { X } from 'lucide-react';
import { FILTER_TEXT } from '../inventory-filters.constants';
import type { FilterChipsProps } from '../inventory-filters.types';

/** The filters in use above the table; the cross takes one away. */
export function FilterChips({ chips, onRemove, onClear }: FilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="border-line flex shrink-0 flex-wrap items-center gap-2 border-b px-3 py-2">
      {chips.map(({ group, label }) => (
        <span
          key={group}
          className="bg-tint text-primary flex h-7 items-center gap-1 rounded-md pr-1 pl-2.5 text-xs font-medium"
        >
          {label}
          <button
            type="button"
            aria-label={`${FILTER_TEXT.REMOVE}: ${label}`}
            onClick={() => onRemove(group)}
            className="flex size-5 items-center justify-center rounded hover:bg-white/70"
          >
            <X size={13} />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="text-muted hover:text-ink px-1 text-xs font-medium"
      >
        {FILTER_TEXT.CLEAR_ALL}
      </button>
    </div>
  );
}
