import { cn } from '@/shared/utils/cn';
import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { formatDateTime } from '@/shared/utils/format-date';
import { TIMELINE_TONES } from '../inventory.constants';
import type { VehicleSectionProps } from '../inventory.types';

/** What happened to the vehicle, newest first. */
export function VehicleTimeline({ vehicle }: VehicleSectionProps) {
  return (
    <ol className="flex flex-col gap-3 text-xs">
      {vehicle.timeline.map((event) => (
        <li key={event.id} className="flex gap-2.5">
          <span
            className={cn(
              'mt-1 size-2 shrink-0 rounded-full',
              TONE_CLASSES[TIMELINE_TONES[event.kind]],
            )}
          />
          <span>
            <span className="block font-medium">{event.text}</span>
            <span className="text-muted">{formatDateTime(event.at)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
