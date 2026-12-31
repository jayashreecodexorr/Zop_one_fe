import { Badge } from '@/shared/components/ui/badge';
import { leadDotOf } from '@/shared/constants/status-colors.constants';
import { useLeadStatuses } from '../hooks/use-lead-statuses';
import type { LeadStatusBadgeProps } from '../leads.types';

export function LeadStatusBadge({ status }: LeadStatusBadgeProps) {
  const { labelOf } = useLeadStatuses();
  return (
    <Badge tone="neutral" dot={leadDotOf(status)}>
      {labelOf(status)}
    </Badge>
  );
}
