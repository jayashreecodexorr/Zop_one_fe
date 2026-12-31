import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { LEADS_TEXT } from '../../leads.constants';
import type { LeadItemProps } from './lead-list.types';

/** Red when it is late or the customer did not come, amber when nobody planned a next step. */
export function NextActionCell({ lead }: LeadItemProps) {
  const { next_action: nextAction, follow_up: due = [] } = lead;
  if (!nextAction) {
    return due.includes('no_next_action') ? (
      <span className="text-attention">{LEADS_TEXT.NO_NEXT_ACTION}</span>
    ) : (
      LEADS_TEXT.NONE
    );
  }
  const isMissed = due.includes('missed_appointment');
  const isLate = nextAction.is_overdue || isMissed;
  const reason = isMissed ? LEADS_TEXT.MISSED : LEADS_TEXT.OVERDUE;

  return (
    <span className={cn('block text-xs leading-4', isLate && 'text-danger')}>
      <span title={nextAction.title} className="block max-w-44 truncate font-medium">
        {nextAction.title}
      </span>
      <span className={cn('block', !isLate && 'text-muted')}>
        {isLate && `${reason} · `}
        {formatDateTime(nextAction.due_at)}
      </span>
    </span>
  );
}
