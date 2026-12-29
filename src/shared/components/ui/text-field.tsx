import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';
import { INLINE_FIELD } from '../../constants/field.constants';
import { COMMON_TEXT } from '../../constants/text.constants';
import { PASSWORD_MAX_BYTES } from '../../constants/validation.constants';
import { cn } from '../../utils/cn';
import { KEEP_TEXT } from '../../utils/input-rules';
import { IconButton } from './icon-button';
import type { TextFieldProps } from './ui.types';

/** A password is hidden until the user clicks the eye. `isInline` puts the label on the left. */
export function TextField({
  label,
  error,
  type,
  isInline = false,
  isRequired = false,
  ...props
}: TextFieldProps) {
  const errorId = useId();
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={cn('flex flex-col gap-1.5 text-xs', isInline && INLINE_FIELD.ROW)}>
      <div className={cn('relative', isInline && 'sm:contents')}>
        <label className={cn('flex flex-col gap-1.5 font-medium', isInline && 'sm:contents')}>
          <span className={cn(isInline && INLINE_FIELD.LABEL)}>
            {label}
            {isRequired && <span className="text-danger"> *</span>}
          </span>
          <input
            type={isPassword && isVisible ? 'text' : type}
            aria-invalid={error !== undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'placeholder:text-muted rounded-xl border bg-white pl-3 text-sm font-normal read-only:bg-slate-50',
              isInline ? 'h-9.5' : 'h-10',
              isPassword ? 'pr-11' : 'pr-3',
              error ? 'border-danger' : 'border-line',
            )}
            {...(isPassword && { ...KEEP_TEXT, maxLength: PASSWORD_MAX_BYTES })}
            {...props}
          />
        </label>
        {isPassword && (
          <span className="absolute right-1 bottom-1">
            <IconButton
              icon={isVisible ? Eye : EyeOff}
              label={isVisible ? COMMON_TEXT.HIDE_PASSWORD : COMMON_TEXT.SHOW_PASSWORD}
              aria-pressed={isVisible}
              onClick={() => setIsVisible((value) => !value)}
            />
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className={cn('text-danger', isInline && INLINE_FIELD.ERROR)}>
          {error}
        </p>
      )}
    </div>
  );
}
