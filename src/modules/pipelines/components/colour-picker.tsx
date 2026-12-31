import { Check } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import type { ColourPickerProps } from '../pipeline-editor.types';
import { COLOUR_KEYS, PIPELINES_TEXT, STAGE_COLOURS } from '../pipelines.constants';

export function ColourPicker({ value, onChange }: ColourPickerProps) {
  return (
    <div role="radiogroup" aria-label={PIPELINES_TEXT.COLOUR} className="flex items-center gap-1.5">
      {COLOUR_KEYS.map((key) => {
        const { label, dot } = STAGE_COLOURS[key];
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={key === value}
            aria-label={label}
            title={label}
            onClick={() => onChange(key)}
            className={cn('flex size-5 items-center justify-center rounded-full text-white', dot)}
          >
            {key === value && <Check size={12} strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}
