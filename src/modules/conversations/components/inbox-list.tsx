import { Funnel, MessageSquareText } from 'lucide-react';
import { useState } from 'react';
import { useGetLeadStatsQuery } from '@/modules/leads';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { SearchInput } from '@/shared/components/ui/search-input';
import { FilterSelect } from '@/shared/components/ui/select';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { CHANNEL_OPTIONS } from '@/shared/constants/channels.constants';
import { useDebounce } from '@/shared/hooks/use-debounce';
import type { Channel } from '@/shared/types/common.types';
import { cn } from '@/shared/utils/cn';
import { useGetConversationsQuery } from '../conversations.api';
import {
  CONVERSATION_STATES,
  CONVERSATION_TABS,
  CONVERSATION_TEXT,
  DEFAULT_TAB,
} from '../conversations.constants';
import type { ConversationState, ConversationTab } from '../conversations.types';
import type { InboxListProps } from './conversations-props.types';
import { InboxRow } from './inbox-row';

export function InboxList({ activeId, onSelect }: InboxListProps) {
  const [state, setState] = useState<ConversationState>('open');
  const [tab, setTab] = useState<ConversationTab>(DEFAULT_TAB);
  const [owner, setOwner] = useState<string>();
  const [channel, setChannel] = useState<Channel>();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim());
  const { data: stats } = useGetLeadStatsQuery();
  const {
    currentData: data,
    error,
    refetch,
  } = useGetConversationsQuery({
    state,
    tab,
    owner,
    channel,
    search: debouncedSearch || undefined,
  });

  const openTab = (next: ConversationTab, nextOwner?: string) => {
    setTab(next);
    setOwner(nextOwner);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-col gap-2 px-3 pt-2 pb-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-heading font-bold">{CONVERSATION_TEXT.INBOX}</h2>
          <Tabs
            label={CONVERSATION_TEXT.STATES}
            items={CONVERSATION_STATES.map(({ value, label }) => ({
              value,
              label,
              count: data?.counts[value],
            }))}
            value={state}
            onChange={setState}
            variant="pills"
          />
        </div>
        <div className="border-line flex items-end justify-between border-b">
          <Tabs
            label={CONVERSATION_TEXT.TABS}
            items={CONVERSATION_TABS.map(({ value, label }) => ({
              value,
              label,
              count: data?.counts[value],
            }))}
            value={tab}
            onChange={(next) => openTab(next)}
            variant="compact"
          />
          <FilterSelect
            label={CONVERSATION_TEXT.ASSIGNED}
            options={(stats?.owners ?? []).map(({ id, name }) => ({ value: id, label: name }))}
            value={owner}
            onChange={(next) => openTab(next ? 'assigned' : DEFAULT_TAB, next)}
            isPlain
            className={cn(
              'border-b-2',
              owner ? 'border-primary text-primary' : 'border-transparent',
            )}
          />
        </div>
        <div className="flex gap-2">
          <SearchInput
            label={CONVERSATION_TEXT.SEARCH_INBOX}
            placeholder={CONVERSATION_TEXT.SEARCH_INBOX_PLACEHOLDER}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-8 flex-1"
          />
          <FilterSelect
            label={CONVERSATION_TEXT.FILTER}
            options={CHANNEL_OPTIONS}
            value={channel}
            onChange={setChannel}
            icon={Funnel}
          />
        </div>
      </div>
      {error && <ErrorState message={error.message} onRetry={() => void refetch()} />}
      {!error && !data && <RowsSkeleton rows={9} hasAvatar />}
      {!error && data?.items.length === 0 && (
        <EmptyState icon={MessageSquareText} title={CONVERSATION_TEXT.EMPTY_INBOX} />
      )}
      {!error && (
        <ul className="flex-1 overflow-y-auto [scrollbar-width:none]">
          {data?.items.map((conversation) => (
            <InboxRow
              key={conversation.id}
              conversation={conversation}
              isActive={conversation.id === activeId}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
