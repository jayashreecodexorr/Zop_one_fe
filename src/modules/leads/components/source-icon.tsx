import { cn } from '@/shared/utils/cn';
import { useLeadOptions } from '../hooks/use-lead-options';
import { OTHER_SOURCE_ICON, SOURCE_ICONS } from '../lead-sources.constants';
import type { SourceIconProps } from '../lead-source.types';

const SIZES = { sm: { box: 'size-5', icon: 11 }, md: { box: 'size-6.5', icon: 14 } } as const;

/** Where the lead came from, as a round picture; its name shows on hover. */
export function SourceIcon({ source, size = 'md' }: SourceIconProps) {
  const { labelOf } = useLeadOptions();
  const name = labelOf('lead_source', source);
  const { icon: Icon, path, className } = SOURCE_ICONS[source] ?? OTHER_SOURCE_ICON;

  return (
    <span
      role="img"
      title={name}
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full text-white',
        SIZES[size].box,
        className,
      )}
    >
      {Icon && <Icon size={SIZES[size].icon} aria-hidden />}
      {path && (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          width={SIZES[size].icon}
          height={SIZES[size].icon}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={path} />
        </svg>
      )}
    </span>
  );
}
