'use client';

import { useGetLeadQuery } from '@/modules/leads';
import { ConversationPanel } from './conversation-panel';
import type { LeadConversationProps } from './conversations-props.types';

/** The conversation of one lead, for the lead page. */
export function LeadConversation({ leadId }: LeadConversationProps) {
  const { data: lead } = useGetLeadQuery(leadId);
  if (!lead) return null;
  return (
    <ConversationPanel
      conversationId={lead.conversation_id}
      customerName={lead.name}
      leadId={leadId}
    />
  );
}
