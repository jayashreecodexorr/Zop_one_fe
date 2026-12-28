import { MessageSquareText, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { SearchInput } from '@/shared/components/ui/search-input';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs } from '@/shared/components/ui/tabs';
import { useGetMeQuery } from '@/modules/auth';
import { useCloseOutside } from '@/shared/hooks/use-close-outside';
import { usePendingMessages } from '@/shared/hooks/use-pending-messages';
import { notify } from '@/shared/utils/notify';
import { cn } from '@/shared/utils/cn';
import { useGetMessagesQuery, useSendMessageMutation } from '../conversations.api';
import { CHANNEL_FILTERS, CONVERSATION_TEXT } from '../conversations.constants';
import type { ChannelFilter, MessageEvent, SendMessageArgs } from '../conversations.types';
import { matchesSearch } from '../conversations.utils';
import { Composer } from './composer';
import type { ConversationPanelProps } from './conversations-props.types';
import { Timeline } from './timeline';

const CHANNEL_CHIPS = CHANNEL_FILTERS.map(({ value, label }) => ({
  value,
  label,
  icon: value !== 'all' && <ChannelIcon channel={value} size={14} />,
  isIconOnly: value === 'instagram' || value === 'facebook',
}));

/** Channel chips, timeline and composer. Used by the lead page and the inbox. */
export function ConversationPanel({
  conversationId,
  customerName,
  leadId,
}: ConversationPanelProps) {
  const [filter, setFilter] = useState<ChannelFilter>('all');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const filtersRef = useCloseOutside();
  const [search, setSearch] = useState('');
  const { currentData, error, refetch } = useGetMessagesQuery({
    conversation_id: conversationId,
    channel: filter === 'all' ? undefined : filter,
  });
  const [sendMessage] = useSendMessageMutation();
  const { data: me } = useGetMeQuery();
  const shownIds = useMemo(() => currentData?.items.map(({ id }) => id) ?? [], [currentData]);
  const { pending, add, retry } = usePendingMessages(async (args: SendMessageArgs) => {
    const { data, error } = await sendMessage(args);
    if (error) notify.error(error.message);
    return data?.id ?? null;
  }, shownIds);
  const events = useMemo(() => {
    const sending = pending.map(({ id, args, at, status, attachments }): MessageEvent => ({
      id,
      type: 'message',
      at,
      direction: 'outgoing',
      channel: args.channel,
      author: (args.send_as === 'dealership' ? me?.tenant?.name : me?.name) ?? '',
      text: args.text,
      attachments,
      status,
    }));
    return (
      currentData &&
      [...currentData.items, ...sending].filter((event) => matchesSearch(event, search))
    );
  }, [currentData, pending, me, search]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-line flex shrink-0 items-center gap-1 border-b px-3 py-1">
        <div className="border-line mr-auto flex min-w-0 items-center overflow-x-auto rounded-lg border">
          <Tabs
            label={CONVERSATION_TEXT.CHANNELS}
            items={CHANNEL_CHIPS}
            value={filter}
            onChange={setFilter}
            variant="chips"
          />
        </div>
        {/* Search lives in More filters; the icon stays tinted while a search is on */}
        <details
          ref={filtersRef}
          className="relative shrink-0"
          onToggle={({ currentTarget }) => setIsFiltersOpen(currentTarget.open)}
        >
          <summary
            aria-label={CONVERSATION_TEXT.FILTERS}
            title={CONVERSATION_TEXT.FILTERS}
            className={cn(
              'flex size-8 cursor-pointer list-none items-center justify-center rounded-md transition-colors',
              isFiltersOpen || search
                ? 'bg-tint text-primary'
                : 'text-slate-700 hover:bg-slate-100',
            )}
          >
            <SlidersHorizontal size={16} />
          </summary>
          <div className="border-line absolute top-full right-0 z-20 mt-1 flex w-64 flex-col gap-2 rounded-md border bg-white p-2 shadow-lg">
            <p className="text-muted text-xs font-semibold">{CONVERSATION_TEXT.FILTERS}</p>
            {isFiltersOpen && (
              <SearchInput
                autoFocus
                label={CONVERSATION_TEXT.SEARCH}
                placeholder={CONVERSATION_TEXT.SEARCH_PLACEHOLDER}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-8 text-xs"
              />
            )}
          </div>
        </details>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        {error && <ErrorState message={error.message} onRetry={() => void refetch()} />}
        {!error && !events && <Skeleton className="m-4 flex-1" />}
        {!error && events?.length === 0 && (
          <EmptyState icon={MessageSquareText} title={CONVERSATION_TEXT.EMPTY} />
        )}
        {!error && events && events.length > 0 && (
          <Timeline events={events} leadId={leadId} onRetry={retry} />
        )}
      </div>
      <Composer conversationId={conversationId} customerName={customerName} onSend={add} />
    </div>
  );
}
