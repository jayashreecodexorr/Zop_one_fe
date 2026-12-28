import { JOURNEY_STEPS } from '@/modules/leads';
import { Stepper } from '@/shared/components/ui/stepper';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { InboxJourneyProps } from './conversations-props.types';

/** The lead's sales journey; the inbox has no journey card, so it sits in the header area. */
export function InboxJourney({ lead, className }: InboxJourneyProps) {
  return (
    <div role="group" aria-label={CONVERSATION_TEXT.SALES_JOURNEY} className={className}>
      <Stepper steps={JOURNEY_STEPS} current={lead.journey_stage} />
    </div>
  );
}
