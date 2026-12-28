import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { cn } from '@/shared/utils/cn';
import { formatTime } from '@/shared/utils/format-date';
import type { EventCardProps } from './conversations-props.types';

export function EventCard({
  icon: Icon,
  tone,
  title,
  description,
  at,
  action,
  menu,
}: EventCardProps) {
  return (
    <div className="bg-page flex items-center gap-2.5 rounded-xl px-3 py-1">
      <span
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-full',
          TONE_CLASSES[tone],
        )}
      >
        <Icon size={15} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>
        <p className="text-muted text-xs">{description}</p>
      </div>
      {action}
      <time dateTime={at} className="text-muted shrink-0 text-xs">
        {formatTime(at)}
      </time>
      {menu}
    </div>
  );
}
