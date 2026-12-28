'use client';

import { useState } from 'react';
import { cn } from '@/shared/utils/cn';
import { useGetConversationsQuery } from '../conversations.api';
import { DEFAULT_TAB } from '../conversations.constants';
import type { ConversationSummary } from '../conversations.types';
import { InboxChat } from './inbox-chat';
import { InboxList } from './inbox-list';

export function InboxPage() {
  const [selected, setSelected] = useState<ConversationSummary | null>(null);
  // Same request as the first one of the list, so it comes from the cache
  const { data } = useGetConversationsQuery({ state: 'open', tab: DEFAULT_TAB });
  const active = selected ?? data?.items[0];

  return (
    <div className="border-line h-fitted flex border-t">
      {/* Small screens show the list or the chat, not both */}
      <div
        className={cn(
          'border-line w-full shrink-0 border-r bg-white lg:w-84',
          selected && 'max-lg:hidden',
        )}
      >
        <InboxList activeId={active?.id} onSelect={setSelected} />
      </div>
      {active && (
        <div className={cn('min-w-0 flex-1', !selected && 'max-lg:hidden')}>
          {/* The key clears the tab, the search and the unsent text when another chat opens */}
          <InboxChat key={active.id} conversation={active} onBack={() => setSelected(null)} />
        </div>
      )}
    </div>
  );
}
