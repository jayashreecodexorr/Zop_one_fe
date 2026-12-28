import Image from 'next/image';
import { AVATAR_CLASSES } from '../../constants/colors.constants';
import { cn } from '../../utils/cn';
import { initials } from '../../utils/initials';
import type { AvatarProps } from './ui.types';

const SIZES = {
  xs: 'size-5.5 text-[10px]',
  sm: 'size-7 text-[11px]',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
  xl: 'size-14 text-lg',
} as const;

/** The same name always gets the same color. */
const colorOf = (name: string): string | undefined => {
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return AVATAR_CLASSES[sum % AVATAR_CLASSES.length];
};

/** Shows `src` when there is one, else the initials. `isSolid` is for the logged-in user and the customer of a lead. */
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
            isSolid ? 'to-primary bg-linear-to-br from-violet-500 text-white' : colorOf(name),
          )}
        >
          {initials(name)}
        </span>
      )}
    </span>
  );
}
