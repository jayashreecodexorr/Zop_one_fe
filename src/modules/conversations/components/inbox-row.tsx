import { memo } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import { cn } from '@/shared/utils/cn';
import { formatShort } from '@/shared/utils/format-date';
import type { InboxRowProps } from './conversations-props.types';

export const InboxRow = memo(function InboxRow({
  conversation,
  isActive,
  onSelect,
}: InboxRowProps) {
  const {
    name,
    last_message: lastMessage,
    source,
    campaign,
    channel,
    last_message_at: lastMessageAt,
    unread_count: unreadCount,
  } = conversation;
  const isUnread = unreadCount > 0;

  return (
    <li>
      <button
        type="button"
        aria-current={isActive}
        onClick={() => onSelect(conversation)}
        className={cn(
          'border-line relative flex w-full items-center gap-2.5 border-b py-1.5 pr-3 pl-4 text-left text-xs -outline-offset-2',
          isActive ? 'bg-tint/60' : 'hover:bg-slate-50',
        )}
      >
        {isUnread && <span className="bg-success absolute left-1.5 size-1.5 rounded-full" />}
        <Avatar name={name} size="lg" isSolid={isActive} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[13px] font-semibold">{name}</span>
            <span className={cn('shrink-0 text-[11px]', !isUnread && 'text-muted')}>
              {formatShort(lastMessageAt)}
            </span>
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className={cn('truncate', !isUnread && 'text-muted')}>{lastMessage}</span>
            {isUnread && (
              <span className="bg-success flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </span>
          <span className="text-muted mt-0.5 flex items-start gap-1.5 text-[11px]">
            <ChannelIcon channel={channel} size={13} />
            <span>{[source, campaign].filter(Boolean).join(' • ')}</span>
          </span>
        </span>
      </button>
    </li>
  );
});
