import { Hash, Pin, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useGetMeQuery } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { SearchInput } from '@/shared/components/ui/search-input';
import { ChatSkeleton } from '@/shared/components/ui/skeletons';
import { usePendingMessages } from '@/shared/hooks/use-pending-messages';
import { notify } from '@/shared/utils/notify';
import {
  useGetChannelQuery,
  useGetChatMessagesQuery,
  useSendChatMessageMutation,
} from '../team-chat.api';
import { CHAT_TEXT } from '../team-chat.constants';
import type { ChatMessage, ChatThreadProps, OutgoingChat } from '../team-chat.types';
import { groupMessagesByDay } from '../team-chat.utils';
import { ChatComposer } from './chat-composer';
import { MessageItem } from './message-item';

/**
 * The open chat: header with search and pinned, the messages by day and the composer.
 * A sent message shows at once (sending, then sent, or failed with Retry).
 */
export function ChatThread({ channel }: ChatThreadProps) {
  const channelId = channel?.id ?? '';
  const isChannel = channel?.kind === 'channel';
  const { data: fetched } = useGetChatMessagesQuery(channelId, { skip: !channel });
  const { data: me } = useGetMeQuery();
  const [send] = useSendChatMessageMutation();
  const shownIds = useMemo(() => fetched?.map(({ id }) => id) ?? [], [fetched]);
  const { pending, add, retry } = usePendingMessages(async ({ args }: OutgoingChat) => {
    const { data, error } = await send(args);
    if (error) notify.error(error.message);
    return data?.id ?? null;
  }, shownIds);
  const messages = useMemo(() => {
    const sending = pending.map(({ id, args, at, status, attachments }): ChatMessage => ({
      id,
      channel_id: channelId,
      author: { id: me?.id ?? '', name: me?.name ?? '', title: '' },
      text: args.args.text,
      sent_at: at,
      lead: args.lead,
      attachments,
      reactions: [],
      reply_count: 0,
      is_pinned: false,
      status,
    }));
    return fetched && [...fetched, ...sending];
  }, [fetched, pending, me, channelId]);
  const pendingIds = new Set(pending.map(({ id }) => id));
  const { data: detail } = useGetChannelQuery(channelId, { skip: !isChannel });
  const [isSearching, setIsSearching] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);
  const [search, setSearch] = useState('');
  const endRef = useRef<HTMLLIElement>(null);
  const query = search.trim().toLowerCase();
  const shown = messages?.filter(({ text }) => !query || text.toLowerCase().includes(query));
  const typing = detail?.typing ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="border-line relative flex shrink-0 items-center gap-2 border-b px-4 py-2">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1 text-subheading font-bold">
            {isChannel && <Hash size={15} className="text-muted" />}
            {channel?.name}
          </h2>
          {isChannel && (
            <p className="text-muted truncate text-xs">
              {channel.description} · {CHAT_TEXT.MEMBER_COUNT(channel.member_count)}
            </p>
          )}
        </div>
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={isSearching}
          onClick={() => {
            setIsSearching(!isSearching);
            setSearch('');
          }}
        >
          <Search size={14} />
          <span className="max-lg:sr-only">{CHAT_TEXT.SEARCH_CHANNEL}</span>
        </Button>
        {isChannel && (
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={isPinnedOpen}
            onClick={() => setIsPinnedOpen(!isPinnedOpen)}
          >
            <Pin size={14} />
            {CHAT_TEXT.PINNED} ({detail?.pinned.length ?? 0})
          </Button>
        )}
        {isPinnedOpen && detail && (
          <ul className="border-line absolute top-full right-4 z-10 mt-1 flex max-h-72 w-96 flex-col gap-3 overflow-y-auto rounded-md border bg-white p-3 shadow-lg">
            {detail.pinned.length === 0 && (
              <li className="text-muted text-xs">{CHAT_TEXT.NO_PINNED}</li>
            )}
            {detail.pinned.map((message) => (
              <MessageItem key={message.id} message={message} isReply />
            ))}
          </ul>
        )}
      </header>
      {isSearching && (
        <div className="border-line border-b px-4 py-1.5">
          <SearchInput
            label={CHAT_TEXT.SEARCH_CHANNEL}
            placeholder={CHAT_TEXT.SEARCH_CHANNEL}
            value={search}
            autoFocus
            onChange={({ target }) => setSearch(target.value)}
            className="h-8 w-full text-compact"
          />
        </div>
      )}
      <ul className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        {!shown && (
          <li className="flex min-h-0 flex-1 flex-col">
            <ChatSkeleton />
          </li>
        )}
        {messages?.length === 0 && <li className="text-muted text-center">{CHAT_TEXT.EMPTY}</li>}
        {query && shown?.length === 0 && (
          <li className="text-muted text-center">{CHAT_TEXT.NO_MATCH}</li>
        )}
        {shown &&
          groupMessagesByDay(shown).map(({ label, messages: dayMessages }) => (
            <li key={label} className="flex flex-col gap-4">
              <h3 className="before:bg-line after:bg-line flex items-center text-caption font-medium before:h-px before:flex-1 after:h-px after:flex-1">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5">{label}</span>
              </h3>
              <ul className="flex flex-col gap-4">
                {dayMessages.map((message) => (
                  <MessageItem
                    key={message.id}
                    message={message}
                    onRetry={pendingIds.has(message.id) ? retry : undefined}
                  />
                ))}
              </ul>
            </li>
          ))}
        <li ref={endRef} aria-hidden />
      </ul>
      {typing.length > 0 && (
        <p className="text-muted px-4 pb-1 text-xs italic" role="status">
          {typing.map(({ name }) => name.split(' ')[0]).join(', ')}{' '}
          {typing.length === 1 ? CHAT_TEXT.IS_TYPING : CHAT_TEXT.ARE_TYPING}
        </p>
      )}
      {channel && <ChatComposer key={channelId} channelId={channelId} onSend={add} />}
    </section>
  );
}
