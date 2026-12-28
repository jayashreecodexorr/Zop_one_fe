import { AppointmentDialog, SoldDialog, useGetLeadQuery } from '@/modules/leads';
import type { LeadActionDialogProps } from '../opportunities.types';

/** Books an appointment or marks a lead as sold from the board, with the dialogs of the lead page. */
export function LeadActionDialog({ target, onClose }: LeadActionDialogProps) {
  const { data: lead } = useGetLeadQuery(target.lead_id);
  if (!lead) return null;
  return target.kind === 'book' ? (
    <AppointmentDialog lead={lead} onClose={onClose} />
  ) : (
    <SoldDialog lead={lead} onClose={onClose} />
  );
}
