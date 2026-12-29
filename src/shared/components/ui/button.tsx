import Link from 'next/link';
import { cn } from '../../utils/cn';
import type { ButtonLinkProps, ButtonProps } from './ui.types';

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  outline: 'border border-line bg-white text-ink hover:bg-slate-50',
  ghost: 'text-primary hover:bg-tint',
  danger: 'bg-danger text-white hover:bg-danger-hover',
  dark: 'bg-primary text-white hover:bg-primary-hover',
} as const;
const SIZES = { sm: 'h-7.5 px-3 text-compact', md: 'h-8.5 px-4 text-button' } as const;
const BASE =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors disabled:opacity-50';

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...props}
    />
  );
}

/** A link that looks like a button. */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...props} />;
}
