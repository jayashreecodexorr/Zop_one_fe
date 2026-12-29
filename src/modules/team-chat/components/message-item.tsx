import { SmilePlus } from 'lucide-react';
import { memo, useState } from 'react';
import { useGetMeQuery } from '@/modules/auth';
import { Avatar } from '@/shared/components/ui/avatar';
import { MessageAttachment } from '@/shared/components/ui/message-attachment';
import { MessageStatusIcon } from '@/shared/components/ui/message-status';
import { MESSAGE_STATUS_TEXT } from '@/shared/constants/text.constants';
import { cn } from '@/shared/utils/cn';
import { formatTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useReactMutation } from '../team-chat.api';
import { CHAT_TEXT, QUICK_REACTIONS } from '../team-chat.constants';
import type { MessageItemProps } from '../team-chat.types';
import { LeadLinkCard } from './lead-link-card';
import { Replies } from './replies';

/** The brackets keep the mentions in the result of split. */
const MENTIONS = /(@\w+)/;

/**
 * Your messages on the right in colour, with time and status (Retry when not sent); the others on
 * the left in white, under the name. Reactions and replies come once the server has the message.
 */
export const MessageItem = memo(function MessageItem({
  message,
  isReply,
  onRetry,
}: MessageItemProps) {
  const { author, lead, attachments, reactions, reply_count: replyCount, status } = message;
  const { data: me } = useGetMeQuery();
  const isMine = author.id === me?.id;
  const [isPicking, setIsPicking] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [react] = useReactMutation();
  const toggle = (emoji: string) => {
    setIsPicking(false);
    void react({ message_id: message.id, channel_id: message.channel_id, emoji }).then(
      ({ error }) => error && notify.error(error.message),
    );
  };

  const body = (
    <>
      {message.text && (
        <p className="text-sm wrap-anywhere whitespace-pre-wrap">
          {message.text.split(MENTIONS).map((part, index) =>
            MENTIONS.test(part) ? (
              <span
                key={index}
                className={cn(
                  'text-primary rounded px-0.5 font-medium',
                  isMine ? 'bg-white/70' : 'bg-tint',
                )}
              >
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </p>
      )}
      {attachments.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <MessageAttachment key={attachment.id} attachment={attachment} />
          ))}
        </div>
      )}
      {lead && <LeadLinkCard lead={lead} />}
    </>
  );

  const extras = !onRetry && (
    <>
      <div className="flex flex-wrap items-center gap-1">
        {reactions.map(({ emoji, count, is_mine: isMyReaction }) => (
          <button
            key={emoji}
            type="button"
            aria-pressed={isMyReaction}
            onClick={() => toggle(emoji)}
            className={cn(
              'flex h-6 items-center gap-1 rounded-full border px-2 text-xs',
              isMyReaction ? 'border-primary/40 bg-tint text-primary' : 'border-line bg-white',
            )}
          >
            {emoji} {count}
          </button>
        ))}
        {isPicking ? (
          QUICK_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => toggle(emoji)}
              className="h-6 rounded-full px-1 hover:bg-slate-100"
            >
              {emoji}
            </button>
          ))
        ) : (
          <button
            type="button"
            aria-label={CHAT_TEXT.REACT}
            onClick={() => setIsPicking(true)}
            className="text-muted flex size-6 items-center justify-center rounded-full opacity-0 group-hover:opacity-100 hover:bg-slate-100 focus:opacity-100"
          >
            <SmilePlus size={14} />
          </button>
        )}
      </div>
      {replyCount > 0 && !isReply && (
        <button
          type="button"
          aria-expanded={showReplies}
          onClick={() => setShowReplies(!showReplies)}
          className="text-primary text-xs font-medium hover:underline"
        >
          {showReplies
            ? CHAT_TEXT.HIDE_REPLIES
            : `${replyCount} ${replyCount === 1 ? CHAT_TEXT.REPLY : CHAT_TEXT.REPLIES}`}
        </button>
      )}
      {showReplies && <Replies messageId={message.id} />}
    </>
  );

  if (isMine) {
    return (
      <li className="group flex flex-col items-end gap-1">
        <div className="bg-sent max-w-[75%] rounded-xl rounded-tr-sm px-3 py-1.5">
          {body}
          <p className="text-muted mt-0.5 flex items-center justify-end gap-1.5 text-caption">
            {status === 'failed' && onRetry && (
              <>
                <span className="text-danger font-medium">{MESSAGE_STATUS_TEXT.failed}</span>
                <button
                  type="button"
                  onClick={() => onRetry(message.id)}
                  className="text-primary font-semibold hover:underline"
                >
                  {CHAT_TEXT.RETRY}
                </button>
              </>
            )}
            <time dateTime={message.sent_at}>{formatTime(message.sent_at)}</time>
            <MessageStatusIcon status={status} />
          </p>
        </div>
        {extras}
      </li>
    );
  }

  return (
    <li className="group flex gap-3">
      <Avatar name={author.name} size={isReply ? 'sm' : 'md'} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <p className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold">{author.name}</span>
          {author.title && (
            <span className="bg-page text-muted rounded px-1.5 py-px text-micro font-medium">
              {author.title}
            </span>
          )}
          <time dateTime={message.sent_at} className="text-muted">
            {formatTime(message.sent_at)}
          </time>
        </p>
        <div className="border-line max-w-[75%] rounded-xl rounded-tl-sm border bg-white px-3 py-1.5">
          {body}
        </div>
        {extras}
      </div>
    </li>
  );
});
