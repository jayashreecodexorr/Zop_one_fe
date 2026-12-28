import { ChevronsLeft, ChevronsRight, SquareArrowOutUpRight } from 'lucide-react';
import {
  AppointmentCard,
  NextActionCard,
  PinnedNoteCard,
  QuickActionsCard,
  VehicleInterestCard,
} from '@/modules/leads';
import { ButtonLink } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { leadPath } from '@/shared/constants/routes.constants';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { InboxSidePanelProps } from './conversations-props.types';
import { InboxJourney } from './inbox-journey';

/** Open the lead, its journey and its next steps; the panel folds away. */
export function InboxSidePanel({ lead, isOpen, onToggle, onOpenTab }: InboxSidePanelProps) {
  const toggle = (
    <IconButton
      icon={isOpen ? ChevronsRight : ChevronsLeft}
      label={isOpen ? CONVERSATION_TEXT.HIDE_PANEL : CONVERSATION_TEXT.SHOW_PANEL}
      onClick={onToggle}
      className="border-line border bg-white"
    />
  );

  if (!isOpen)
    return <div className="col-start-2 row-start-1 pt-2 pr-3 max-[1400px]:hidden">{toggle}</div>;

  // Controls and the journey sit beside the header; the cards start where the chat starts
  return (
    <>
      <div className="col-start-2 row-start-1 flex w-86 flex-col gap-3 self-start pt-2 pr-3 max-[1400px]:hidden">
        <div className="flex items-center justify-end gap-2">
          <ButtonLink
            href={leadPath(lead.id)}
            variant="outline"
            size="sm"
            className="border-primary text-primary"
          >
            <SquareArrowOutUpRight size={14} />
            {CONVERSATION_TEXT.OPEN_LEAD}
          </ButtonLink>
          {toggle}
        </div>
        <InboxJourney lead={lead} />
      </div>
      <aside className="col-start-2 row-start-2 mt-2 flex min-h-0 w-86 flex-col gap-2 overflow-y-auto [scrollbar-width:none] *:shrink-0 max-[1400px]:hidden">
        <NextActionCard lead={lead} />
        {lead.pinned_note && <PinnedNoteCard leadId={lead.id} note={lead.pinned_note} />}
        <AppointmentCard lead={lead} />
        <VehicleInterestCard leadId={lead.id} vehicles={lead.vehicles} onOpenTab={onOpenTab} />
        <QuickActionsCard lead={lead} />
      </aside>
    </>
  );
}
