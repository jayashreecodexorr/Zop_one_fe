import { Flag } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { PROFILE_TEXT } from '../../lead-profile.constants';
import type { LeadCardProps } from '../../lead-profile.types';

/** Marks the lead to watch it; a flagged lead shows a red flag. */
export function FlagButton({ lead }: LeadCardProps) {
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  const label = lead.is_flagged ? PROFILE_TEXT.UNFLAG : PROFILE_TEXT.FLAG;

  const toggle = () =>
    void updateLead({ id: lead.id, body: { is_flagged: !lead.is_flagged } }).then(({ data }) => {
      if (data) notify.success(data.is_flagged ? PROFILE_TEXT.FLAGGED : PROFILE_TEXT.UNFLAGGED);
    });

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={lead.is_flagged}
      title={label}
      disabled={isLoading}
      onClick={toggle}
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors',
        lead.is_flagged
          ? 'border-danger/20 bg-danger-soft text-danger'
          : 'border-line text-muted bg-white hover:text-danger',
      )}
    >
      <Flag size={16} className={cn(lead.is_flagged && 'fill-current')} />
    </button>
  );
}
