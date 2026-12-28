'use client';

import { useState } from 'react';
import { Card } from '@/shared/components/ui/card';
import { Page } from '@/shared/components/ui/page';
import { useGetChannelsQuery } from '../team-chat.api';
import { FIRST_CHANNEL } from '../team-chat.constants';
import type { TeamChatPageProps } from '../team-chat.types';
import { ChatList } from './chat-list';
import { ChatThread } from './chat-thread';

/** Chats on the left, the open chat on the right. */
export function TeamChatPage({ channelId }: TeamChatPageProps) {
  const { data: channels } = useGetChannelsQuery();
  const [activeId, setActiveId] = useState(channelId ?? FIRST_CHANNEL);
  const channel = channels?.find(({ id }) => id === activeId);

  return (
    <Page isFitted>
      <Card
        padding="none"
        className="flex min-h-[70vh] flex-1 flex-col overflow-hidden md:min-h-0 md:flex-row"
      >
        <ChatList channels={channels} activeId={activeId} onPick={setActiveId} />
        {/* A new chat starts with closed popovers and its own messages on the way */}
        <ChatThread key={activeId} channel={channel} />
      </Card>
    </Page>
  );
}
