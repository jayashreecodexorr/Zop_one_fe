import { cn } from '@/shared/utils/cn';
import { AUTH_TEXT, STRENGTH_LEVELS } from '../auth.constants';
import type { PasswordStrengthProps } from '../auth.types';
import { strengthOf } from '../auth.utils';

const PARTS = STRENGTH_LEVELS.slice(1);

/** Four parts that fill up with the strength of the password. */
export function PasswordStrength({ password }: PasswordStrengthProps) {
  const level = strengthOf(password);
  const filled = Math.max(1, STRENGTH_LEVELS.indexOf(level));
  if (!password) return null;

  return (
    <div aria-label={`${AUTH_TEXT.PASSWORD_STRENGTH}: ${level.label}`} className="-mt-2">
      <div className="flex gap-1">
        {PARTS.map((part, index) => (
          <span
            key={part.label}
            className={cn('h-1 flex-1 rounded-full', index < filled ? level.color : 'bg-line')}
          />
        ))}
      </div>
      <p className="text-muted mt-1 text-right text-xs">{level.label}</p>
    </div>
  );
}
