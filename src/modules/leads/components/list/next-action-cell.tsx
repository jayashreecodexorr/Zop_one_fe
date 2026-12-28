import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { LEADS_TEXT, NEXT_ACTION_ICONS } from '../../leads.constants';
import type { LeadItemProps } from './lead-list.types';

export function NextActionCell({ lead: { next_action: nextAction } }: LeadItemProps) {
  if (!nextAction) return LEADS_TEXT.NONE;
  const Icon = NEXT_ACTION_ICONS[nextAction.type];

  return (
    <span className="flex items-center gap-2 text-xs leading-4">
      <Icon size={16} className="text-primary shrink-0" />
      <span>
        <span title={nextAction.title} className="block truncate font-medium max-2xl:max-w-32">
          {nextAction.title}
        </span>
        <span className={cn('block', nextAction.is_overdue ? 'text-danger' : 'text-muted')}>
          {formatDateTime(nextAction.due_at)}
        </span>
      </span>
    </span>
  );
}
