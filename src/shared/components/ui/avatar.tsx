import Image from 'next/image';
import { cn } from '../../utils/cn';
import { initials } from '../../utils/initials';
import type { AvatarProps } from './ui.types';

const SIZES = {
  xs: 'size-5.5 text-micro',
  sm: 'size-7 text-caption',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
  xl: 'size-13 text-lg',
} as const;

/** Shows `src` when there is one, else the initials. `isSolid`, in black, is for the logged-in user. */
export function Avatar({ name, src, size = 'md', isSolid = false }: AvatarProps) {
  return (
    <span className="relative inline-flex shrink-0">
      {src ? (
        <span
          className={cn(
            'border-line relative overflow-hidden rounded-full border bg-white',
            SIZES[size],
          )}
        >
          <Image src={src} alt="" fill unoptimized sizes="56px" className="object-contain" />
        </span>
      ) : (
        <span
          aria-hidden
          className={cn(
            'flex items-center justify-center rounded-full font-semibold',
            SIZES[size],
            isSolid ? 'bg-primary text-white' : 'bg-avatar text-ink',
          )}
        >
          {initials(name)}
        </span>
      )}
    </span>
  );
}
