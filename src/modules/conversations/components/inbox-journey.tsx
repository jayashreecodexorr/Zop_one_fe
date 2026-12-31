import { JourneyLine } from '@/modules/leads';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { InboxJourneyProps } from './conversations-props.types';

/** The lead's sales journey; the inbox has no journey card, so it sits in the header area. */
export function InboxJourney({ lead, className }: InboxJourneyProps) {
  return (
    <div role="group" aria-label={CONVERSATION_TEXT.SALES_JOURNEY} className={className}>
      <JourneyLine journey={lead.journey} />
    </div>
  );
}
