import { MessageSquareText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { ChatSkeleton } from '@/shared/components/ui/skeletons';
import { useGetMeQuery } from '@/modules/auth';
import { usePendingMessages } from '@/shared/hooks/use-pending-messages';
import { notify } from '@/shared/utils/notify';
import { useGetMessagesQuery, useSendMessageMutation } from '../conversations.api';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { ChannelFilter, MessageEvent, SendMessageArgs } from '../conversations.types';
import { matchesSearch } from '../conversations.utils';
import { ChatFilters } from './chat-filters';
import { Composer } from './composer';
import type { ConversationPanelProps } from './conversations-props.types';
import { Timeline } from './timeline';

/** Timeline and composer, with the filters of the timeline next to the channel tabs. Used by the lead page and the inbox. */
export function ConversationPanel({
  conversationId,
  customerName,
  leadId,
}: ConversationPanelProps) {
  const [filter, setFilter] = useState<ChannelFilter>('all');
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
      subject: args.channel === 'email' ? args.subject : null,
      text: args.text,
      vehicles: args.vehicles,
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
      <div className="flex min-h-0 flex-1 flex-col">
        {error && <ErrorState message={error.message} onRetry={() => void refetch()} />}
        {!error && !events && <ChatSkeleton />}
        {!error && events?.length === 0 && (
          <EmptyState icon={MessageSquareText} title={CONVERSATION_TEXT.EMPTY} />
        )}
        {!error && events && events.length > 0 && (
          <Timeline events={events} leadId={leadId} onRetry={retry} />
        )}
      </div>
      <Composer
        conversationId={conversationId}
        customerName={customerName}
        leadId={leadId}
        filters={
          <ChatFilters
            channel={filter}
            search={search}
            onChannelChange={setFilter}
            onSearchChange={setSearch}
          />
        }
        onSend={add}
      />
    </div>
  );
}
