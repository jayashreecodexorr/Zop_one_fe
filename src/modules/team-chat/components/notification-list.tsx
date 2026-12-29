import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { cn } from '@/shared/utils/cn';
import { formatShort } from '@/shared/utils/format-date';
import { useGetNotificationsQuery, useMarkAllReadMutation } from '../team-chat.api';
import { CHAT_TEXT, NOTIFICATION_FILTERS, NOTIFICATION_KINDS } from '../team-chat.constants';
import type { NotificationFilter, NotificationListProps } from '../team-chat.types';

/** The panel of Team Chat and the dropdown of the bell show the same list. */
export function NotificationList({ onNavigate }: NotificationListProps) {
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const { currentData: data, error, refetch } = useGetNotificationsQuery(filter);
  const [markAllRead, { isLoading }] = useMarkAllReadMutation();

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-subheading font-bold">{CHAT_TEXT.NOTIFICATIONS}</h2>
        <Button
          size="sm"
          variant="ghost"
          disabled={isLoading || !data?.unread}
          onClick={() => void markAllRead()}
        >
          {CHAT_TEXT.MARK_ALL}
        </Button>
      </div>
      <Tabs
        label={CHAT_TEXT.FILTERS}
        variant="chips"
        items={NOTIFICATION_FILTERS}
        value={filter}
        onChange={setFilter}
      />
      {error && !data && <ErrorState message={error.message} onRetry={() => void refetch()} />}
      {!error && !data && <RowsSkeleton rows={5} hasAvatar />}
      {data?.items.length === 0 && (
        <p className="text-muted py-6 text-center text-xs">{CHAT_TEXT.NO_NOTIFICATIONS}</p>
      )}
      <ul className="flex min-h-0 flex-col gap-1 overflow-y-auto">
        {data?.items.map((item) => {
          const { icon: Icon, tone } = NOTIFICATION_KINDS[item.kind];
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  'flex gap-2.5 rounded-lg p-2 text-xs hover:bg-slate-50',
                  !item.is_read && 'bg-tint/50',
                )}
              >
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full',
                    tone,
                  )}
                >
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block', !item.is_read && 'font-semibold')}>
                    {item.title}
                  </span>
                  <span className="text-muted line-clamp-2">{item.body}</span>
                </span>
                <span className="text-muted shrink-0 text-caption">{formatShort(item.at)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
