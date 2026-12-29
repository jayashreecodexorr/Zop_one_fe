import { X } from 'lucide-react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { longDay } from '../calendar-format.utils';
import { POPOVER_TEXT } from '../calendar.constants';
import type { MorePopoverProps } from '../calendar-props.types';
import { AnchoredPanel } from './anchored-panel';
import { EventChip } from './event-chip';

/** The events behind "+N more"; a click on one opens it. */
export function MorePopover({ day, events, anchor, onOpen, onClose }: MorePopoverProps) {
  return (
    <AnchoredPanel label={longDay(day)} anchor={anchor} onClose={onClose}>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="pl-1 text-sm font-semibold">{longDay(day)}</h3>
        <IconButton icon={X} label={POPOVER_TEXT.CLOSE} onClick={onClose} />
      </div>
      <div className="flex flex-col gap-1">
        {events.map((event) => (
          <EventChip key={event.id} event={event} onOpen={onOpen} />
        ))}
      </div>
    </AnchoredPanel>
  );
}
