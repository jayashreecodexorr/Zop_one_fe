import { useState } from 'react';
import { LeadTabContent, LeadTabs, useGetLeadQuery, type DetailTab } from '@/modules/leads';
import { LeadTasks } from '@/modules/tasks';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Bone, ChatSkeleton } from '@/shared/components/ui/skeletons';
import { INBOX_LEAD_TABS } from '../conversations.constants';
import { ConversationPanel } from './conversation-panel';
import type { InboxChatProps } from './conversations-props.types';
import { InboxLeadHeader } from './inbox-lead-header';
import { InboxSidePanel } from './inbox-side-panel';

/** The open conversation: customer, tabs and chat on the left, the lead's next steps on the right. */
export function InboxChat({ conversation, onBack }: InboxChatProps) {
  const { data: lead, error, refetch } = useGetLeadQuery(conversation.lead_id);
  const [tab, setTab] = useState<DetailTab>('conversation');
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!lead) {
    return (
      <div className="flex h-full flex-col gap-2 p-2">
        <div className="border-line rounded-card flex items-center gap-3 border p-3">
          <Bone className="size-10 rounded-full!" />
          <span className="flex flex-col gap-2">
            <Bone className="h-4 w-40" />
            <Bone className="h-3 w-56" />
          </span>
        </div>
        <ChatSkeleton />
      </div>
    );
  }

  return (
    // Header and tabs on the first row; the chat and the side cards start together on the second
    <div className="grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)] gap-x-2 p-2">
      {/* One white box behind the whole first row: header, tabs and the panel controls */}
      <div className="border-line rounded-card shadow-card col-span-full row-start-1 border bg-white" />
      <div className="col-start-1 row-start-1 flex min-w-0 flex-col px-3 pt-2 [&>[role=group]:last-child]:border-b-0">
        <InboxLeadHeader lead={lead} isPanelOpen={isPanelOpen} onBack={onBack} />
        <LeadTabs lead={lead} items={INBOX_LEAD_TABS} value={tab} onChange={setTab} />
      </div>
      <section className="border-line rounded-card col-start-1 row-start-2 mt-2 min-h-0 shadow-card min-w-0 overflow-hidden border bg-white">
        <LeadTabContent
          tab={tab}
          lead={lead}
          conversation={
            <ConversationPanel
              conversationId={conversation.id}
              customerName={conversation.name}
              leadId={lead.id}
            />
          }
          tasks={<LeadTasks leadId={lead.id} />}
        />
      </section>
      <InboxSidePanel
        lead={lead}
        isOpen={isPanelOpen}
        onToggle={() => setIsPanelOpen(!isPanelOpen)}
        onOpenTab={setTab}
      />
    </div>
  );
}
