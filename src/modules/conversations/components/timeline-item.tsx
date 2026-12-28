import { CalendarCheck, Megaphone } from 'lucide-react';
import { memo } from 'react';
import { formatLongDateTime } from '@/shared/utils/format-date';
import { CONVERSATION_TEXT } from '../conversations.constants';
import { CallLog } from './call-log';
import type { TimelineEventProps } from './conversations-props.types';
import { EventCard } from './event-card';
import { MessageBubble } from './message-bubble';
import { NoteBubble } from './note-bubble';

export const TimelineItem = memo(function TimelineItem({
  event,
  leadId,
  onRetry,
}: TimelineEventProps) {
  switch (event.type) {
    case 'message':
      return <MessageBubble event={event} onRetry={onRetry} />;
    case 'note':
      return <NoteBubble event={event} leadId={leadId} />;
    case 'call':
      return <CallLog event={event} leadId={leadId} />;
    case 'system':
      return (
        <EventCard
          icon={Megaphone}
          tone="primary"
          title={event.title}
          description={event.description}
          at={event.at}
        />
      );
    case 'appointment':
      return (
        <EventCard
          icon={CalendarCheck}
          tone="primary"
          title={CONVERSATION_TEXT.APPOINTMENT_BOOKED}
          description={`${formatLongDateTime(event.starts_at)} • ${event.purpose} • ${CONVERSATION_TEXT.BY} ${event.booked_by}`}
          at={event.at}
        />
      );
  }
});
