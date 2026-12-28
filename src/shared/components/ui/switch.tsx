import { cn } from '../../utils/cn';
import type { SwitchProps } from './ui.types';

/** An on/off toggle; `label` is read by screen readers. */
export function Switch({ label, isOn, isDisabled = false, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      disabled={isDisabled}
      onClick={() => onChange(!isOn)}
      className={cn(
        'relative h-5.5 w-10 shrink-0 rounded-full transition-colors disabled:opacity-40',
        isOn ? 'bg-primary' : 'bg-slate-300',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 left-0.5 size-4.5 rounded-full bg-white shadow transition-transform',
          isOn && 'translate-x-4.5',
        )}
      />
    </button>
  );
}
