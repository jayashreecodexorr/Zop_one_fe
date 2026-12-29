import { CARD_GROUP } from '../../lead-profile.constants';
import { LeadInfoCards } from '../profile/lead-info-cards';
import { QuickActionsCard } from '../profile/quick-actions-card';
import { AppointmentCard } from './appointment-card';
import { AssignmentCard } from './assignment-card';
import type { LeadSidePanelProps } from './lead-detail.types';
import { NextActionCard } from './next-action-card';
import { PinnedNoteCard } from './pinned-note-card';
import { VehicleInterestCard } from './vehicle-interest-card';

/**
 * One box as high as the conversation next to it; when the cards need more room they scroll inside
 * it, without a bar. Below extra-large screens the deal cards of the left column move to its end.
 */
export function LeadSidePanel({ lead, onOpenTab }: LeadSidePanelProps) {
  return (
    <aside
      className={`${CARD_GROUP} min-h-0 min-w-0 [&>section]:mx-4 [&>section]:px-0 [scrollbar-width:none] *:shrink-0 md:overflow-y-auto`}
    >
      <AssignmentCard lead={lead} />
      {lead.pinned_note && <PinnedNoteCard leadId={lead.id} note={lead.pinned_note} />}
      <NextActionCard lead={lead} />
      <AppointmentCard lead={lead} />
      <VehicleInterestCard leadId={lead.id} vehicles={lead.vehicles} onOpenTab={onOpenTab} />
      <QuickActionsCard lead={lead} />
      <div className={`${CARD_GROUP} xl:hidden`}>
        <LeadInfoCards lead={lead} />
      </div>
    </aside>
  );
}
