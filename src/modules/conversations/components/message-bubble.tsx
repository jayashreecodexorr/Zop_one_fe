import { Avatar } from '@/shared/components/ui/avatar';
import { MessageAttachment } from '@/shared/components/ui/message-attachment';
import { MessageStatusIcon } from '@/shared/components/ui/message-status';
import { CHANNEL_LABELS } from '@/shared/constants/channels.constants';
import { MESSAGE_STATUS_TEXT } from '@/shared/constants/text.constants';
import { cn } from '@/shared/utils/cn';
import { formatTime } from '@/shared/utils/format-date';
import { CONVERSATION_TEXT } from '../conversations.constants';
import { firstNameOf } from '../conversations.utils';
import type { MessageBubbleProps } from './conversations-props.types';
import { MessageVehicles } from './message-vehicles';

/** Sent messages on the right in grey with their status, the customer's on the left in white. */
export function MessageBubble({ event, onRetry }: MessageBubbleProps) {
  const isOutgoing = event.direction === 'outgoing';
  const isFailed = isOutgoing && event.status === 'failed';

  return (
    <div
      className={cn(
        'flex max-w-[85%] gap-2 lg:max-w-[70%]',
        isOutgoing && 'flex-row-reverse self-end',
      )}
    >
      <Avatar name={event.author} size="sm" />
      <div
        className={cn(
          'rounded-xl px-3 py-1.5',
          isOutgoing ? 'bg-sent rounded-tr-sm' : 'border-line rounded-tl-sm border bg-white',
          isFailed && 'opacity-80',
        )}
      >
        <p className={cn('text-caption font-medium', isOutgoing && 'text-right')}>
          {firstNameOf(event.author)} • {CHANNEL_LABELS[event.channel]}
        </p>
        {event.attachments.length > 0 && (
          <div className="my-1 flex flex-wrap gap-1.5">
            {event.attachments.map((attachment) => (
              <MessageAttachment key={attachment.id} attachment={attachment} />
            ))}
          </div>
        )}
        {event.vehicles && event.vehicles.length > 0 && (
          <MessageVehicles vehicles={event.vehicles} />
        )}
        {event.subject && <p className="font-semibold wrap-anywhere">{event.subject}</p>}
        {event.text && <p className="wrap-anywhere whitespace-pre-wrap">{event.text}</p>}
        <p
          className={cn(
            'text-muted flex items-center gap-1.5 text-caption',
            isOutgoing && 'justify-end',
          )}
        >
          {isFailed && (
            <>
              <span className="text-danger font-medium">{MESSAGE_STATUS_TEXT.failed}</span>
              <button
                type="button"
                onClick={() => onRetry(event.id)}
                className="text-primary font-semibold hover:underline"
              >
                {CONVERSATION_TEXT.NOT_SENT_RETRY}
              </button>
            </>
          )}
          <time dateTime={event.at}>{formatTime(event.at)}</time>
          {isOutgoing && <MessageStatusIcon status={event.status} />}
        </p>
      </div>
    </div>
  );
}
