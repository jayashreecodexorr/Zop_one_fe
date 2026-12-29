import { Hash, Plus } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { IconButton } from '@/shared/components/ui/icon-button';
import { SearchInput } from '@/shared/components/ui/search-input';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { cn } from '@/shared/utils/cn';
import { useGetChatPeopleQuery, useOpenDirectChatMutation } from '../team-chat.api';
import { CHAT_TEXT } from '../team-chat.constants';
import type { ChatChannel, ChatListProps } from '../team-chat.types';
import { NewChannelDialog } from './new-channel-dialog';
import { PickPeopleDialog } from './pick-people-dialog';

/** Channels and direct chats; the search only filters this list. */
export function ChatList({ channels, activeId, onPick }: ChatListProps) {
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState<ChatChannel['kind']>();
  const { data: people } = useGetChatPeopleQuery(undefined, { skip: adding !== 'direct' });
  const [openDirect, opening] = useOpenDirectChatMutation();
  const query = search.trim().toLowerCase();
  const shown = channels?.filter(({ name }) => name.toLowerCase().includes(query));

  const row = (channel: ChatChannel) => {
    const isActive = channel.id === activeId;
    const hasUnread = channel.unread > 0 && !channel.is_muted;
    return (
      <li key={channel.id}>
        <button
          type="button"
          aria-current={isActive}
          onClick={() => onPick(channel.id)}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-compact hover:bg-slate-100',
            isActive && 'bg-nav-active text-nav-active-ink',
            hasUnread && 'font-semibold',
          )}
        >
          {channel.person ? (
            <span className="relative">
              <Avatar name={channel.person.name} size="xs" />
              <span
                title={channel.is_online ? CHAT_TEXT.ONLINE : CHAT_TEXT.OFFLINE}
                className={cn(
                  'absolute -right-0.5 -bottom-0.5 size-2 rounded-full ring-2 ring-white',
                  channel.is_online ? 'bg-success' : 'bg-slate-300',
                )}
              />
            </span>
          ) : (
            <Hash size={14} className="text-muted" />
          )}
          <span className={cn('flex-1 truncate', channel.is_muted && 'text-muted')}>
            {channel.name}
          </span>
          {hasUnread && (
            <span className="bg-primary rounded-full px-1.5 text-micro font-semibold text-white">
              {channel.unread}
            </span>
          )}
        </button>
      </li>
    );
  };

  const section = (kind: ChatChannel['kind'], title: string, addLabel: string) => (
    <div>
      <h2 className="text-muted flex items-center justify-between pr-0.5 pl-2 text-caption font-semibold uppercase">
        {title}
        <IconButton
          icon={Plus}
          label={addLabel}
          iconSize={14}
          className="size-6"
          onClick={() => setAdding(kind)}
        />
      </h2>
      <ul>{shown?.filter((channel) => channel.kind === kind).map(row)}</ul>
    </div>
  );

  return (
    <nav className="border-line flex flex-col gap-3 overflow-y-auto border-r p-2 md:w-60 md:shrink-0">
      <SearchInput
        label={CHAT_TEXT.SEARCH_CHATS}
        placeholder={CHAT_TEXT.SEARCH_CHATS}
        value={search}
        onChange={({ target }) => setSearch(target.value)}
        className="h-8 w-full text-compact"
      />
      {!shown && <RowsSkeleton rows={7} hasAvatar />}
      {shown?.length === 0 && <p className="text-muted px-2 text-xs">{CHAT_TEXT.NO_CHATS}</p>}
      {shown && section('channel', CHAT_TEXT.CHANNELS, CHAT_TEXT.NEW_CHANNEL)}
      {shown && section('direct', CHAT_TEXT.DIRECT, CHAT_TEXT.NEW_DIRECT)}
      {adding === 'channel' && (
        <NewChannelDialog onCreated={onPick} onClose={() => setAdding(undefined)} />
      )}
      {adding === 'direct' && people && (
        <PickPeopleDialog
          title={CHAT_TEXT.NEW_DIRECT}
          submitLabel={CHAT_TEXT.MESSAGE}
          people={people}
          isMulti={false}
          isLoading={opening.isLoading}
          error={opening.error}
          onSubmit={([userId]) => {
            if (!userId) return;
            void openDirect({ user_id: userId }).then(({ data }) => {
              if (!data) return;
              onPick(data.id);
              setAdding(undefined);
            });
          }}
          onClose={() => setAdding(undefined)}
        />
      )}
    </nav>
  );
}
