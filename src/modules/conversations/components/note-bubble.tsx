import { Pin, PinOff, SquarePen } from 'lucide-react';
import { useCan } from '@/modules/auth';
import { usePinNote } from '@/modules/leads';
import { IconButton } from '@/shared/components/ui/icon-button';
import { formatTime } from '@/shared/utils/format-date';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { NoteBubbleProps } from './conversations-props.types';

/** The brackets keep the mentions in the result of split. */
const MENTIONS = /(@\w+)/;
const MENTION_SIGN = '@';

export function NoteBubble({ event, leadId }: NoteBubbleProps) {
  const canPin = useCan('leads.update');
  const { pin, isPinning } = usePinNote(leadId);
  return (
    <div className="bg-note flex items-center gap-2.5 rounded-xl px-3 py-1">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
        <SquarePen size={15} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          {CONVERSATION_TEXT.INTERNAL_NOTE} • {event.author}
        </p>
        <p className="text-xs">
          {event.text.split(MENTIONS).map((part, index) =>
            part.startsWith(MENTION_SIGN) ? (
              <strong key={index} className="text-primary font-semibold">
                {part}
              </strong>
            ) : (
              part
            ),
          )}
        </p>
      </div>
      <time dateTime={event.at} className="text-muted shrink-0 text-xs">
        {formatTime(event.at)}
      </time>
      {canPin && (
        <IconButton
          icon={event.is_pinned ? PinOff : Pin}
          label={event.is_pinned ? CONVERSATION_TEXT.UNPIN : CONVERSATION_TEXT.PIN}
          iconSize={14}
          disabled={isPinning}
          onClick={() => pin(event.id, !event.is_pinned)}
        />
      )}
    </div>
  );
}
