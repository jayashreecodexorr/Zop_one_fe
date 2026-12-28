import { APP_NAME } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import type { LogoProps } from './ui.types';

/** Mark box, its letter and the name, per size. */
const SIZES = {
  sm: ['size-8 rounded-lg text-lg', 'text-xl'],
  md: ['size-10 rounded-xl text-xl', 'text-2xl'],
  lg: ['size-12 rounded-xl text-2xl', 'text-3xl'],
} as const;

/** Placeholder brand until the real logo is ready: a letter mark and the app name in text. */
export function Logo({ tone, size = 'sm', className }: LogoProps) {
  const [mark, text] = SIZES[size];
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden
        className={cn(
          'to-primary flex items-center justify-center bg-linear-to-br from-violet-500 font-bold text-white',
          mark,
        )}
      >
        {APP_NAME.charAt(0)}
      </span>
      <span
        className={cn(
          'font-bold tracking-tight',
          text,
          tone === 'light' ? 'text-white' : 'text-ink',
        )}
      >
        {APP_NAME}
      </span>
    </span>
  );
}
