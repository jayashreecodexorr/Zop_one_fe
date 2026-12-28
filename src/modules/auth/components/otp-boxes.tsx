import { useRef, type ChangeEvent, type KeyboardEvent } from 'react';
import { OTP_LENGTH } from '@/shared/constants/validation.constants';
import { cn } from '@/shared/utils/cn';
import { AUTH_TEXT } from '../auth.constants';
import type { OtpBoxesProps } from '../auth.types';

const BOXES = Array.from({ length: OTP_LENGTH }, (_, index) => index);

/** One box per digit. Typing moves on, Backspace moves back, and a pasted code fills all boxes. */
export function OtpBoxes({ value, onChange, error, isDisabled }: OtpBoxesProps) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (index: number) =>
    boxes.current[Math.min(Math.max(index, 0), OTP_LENGTH - 1)]?.focus();

  const handleChange = (index: number, { target }: ChangeEvent<HTMLInputElement>) => {
    const digits = target.value.replace(/\D/g, '');
    if (!digits) return;
    // A digit typed after an empty box goes to the first empty one
    const start = Math.min(index, value.length);
    onChange(
      (value.slice(0, start) + digits + value.slice(start + digits.length)).slice(0, OTP_LENGTH),
    );
    focus(start + digits.length);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowLeft') focus(index - 1);
    else if (event.key === 'ArrowRight') focus(index + 1);
    else if (event.key === 'Backspace') {
      event.preventDefault();
      const removed = value[index] ? index : index - 1;
      if (removed < 0) return;
      onChange(value.slice(0, removed) + value.slice(removed + 1));
      focus(removed);
    }
  };

  return (
    <div>
      <div className="flex justify-between gap-2">
        {BOXES.map((index) => (
          <input
            key={index}
            ref={(box) => {
              boxes.current[index] = box;
            }}
            value={value[index] ?? ''}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoFocus={index === 0}
            disabled={isDisabled}
            aria-label={`${AUTH_TEXT.OTP_DIGIT} ${index + 1} ${AUTH_TEXT.OF} ${OTP_LENGTH}`}
            aria-invalid={error !== undefined}
            onFocus={(event) => event.target.select()}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            className={cn(
              'border-line focus:border-brand focus:ring-brand/20 size-11 rounded-lg border bg-white text-center text-lg font-semibold outline-none focus:ring-2 disabled:bg-slate-50',
              error && 'border-danger',
            )}
          />
        ))}
      </div>
      {error && <p className="text-danger mt-1.5 text-xs">{error}</p>}
    </div>
  );
}
