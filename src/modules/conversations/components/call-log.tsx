import { Phone, Play } from 'lucide-react';
import { useState } from 'react';
import { NoteDialog, useUpdateLeadMutation } from '@/modules/leads';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { IconButton } from '@/shared/components/ui/icon-button';
import { formatDuration, localDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { CALL_ACTIONS, CONVERSATION_TEXT } from '../conversations.constants';
import type { CallLogProps } from './conversations-props.types';
import { EventCard } from './event-card';

/** A call with its recording; Call Back makes a call the lead's next action, due now. */
export function CallLog({ event, leadId }: CallLogProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isNoting, setIsNoting] = useState(false);
  const [updateLead] = useUpdateLeadMutation();
  const isOutgoing = event.direction === 'outgoing';
  const title = isOutgoing ? CONVERSATION_TEXT.OUTGOING_CALL : CONVERSATION_TEXT.INCOMING_CALL;

  const callBack = () => {
    const nextAction = {
      type: 'call' as const,
      title: CONVERSATION_TEXT.CALL_BACK_TITLE,
      due_at: localDateTime(new Date()),
    };
    void updateLead({ id: leadId, body: { next_action: nextAction } }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(CONVERSATION_TEXT.CALL_BACK_SAVED),
    );
  };

  const recording = event.recording_url;
  return (
    <>
      <EventCard
        icon={Phone}
        tone="success"
        title={`${title} • ${event.agent}`}
        description={`${event.outcome} • ${formatDuration(event.duration_seconds)}`}
        at={event.at}
        action={
          recording &&
          (isPlaying ? (
            <audio
              src={recording}
              controls
              autoPlay
              aria-label={CONVERSATION_TEXT.PLAY}
              onEnded={() => setIsPlaying(false)}
              className="h-8 w-56 max-w-full"
            />
          ) : (
            <IconButton
              icon={Play}
              label={CONVERSATION_TEXT.PLAY}
              iconSize={13}
              className="border-line rounded-full! border bg-white [&_svg]:fill-current"
              onClick={() => setIsPlaying(true)}
            />
          ))
        }
        menu={
          <ActionMenu
            label={CONVERSATION_TEXT.CALL_ACTIONS}
            actions={CALL_ACTIONS}
            onSelect={(action) => (action === 'Call Back' ? callBack() : setIsNoting(true))}
          />
        }
      />
      {isNoting && <NoteDialog leadId={leadId} onClose={() => setIsNoting(false)} />}
    </>
  );
}
