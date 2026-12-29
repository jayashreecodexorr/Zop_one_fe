import { Badge } from '@/shared/components/ui/badge';
import { useLeadStatuses } from '../hooks/use-lead-statuses';
import { LEAD_STATUS_TONES } from '../leads.constants';
import type { LeadStatusBadgeProps } from '../leads.types';

export function LeadStatusBadge({ status }: LeadStatusBadgeProps) {
  const { labelOf } = useLeadStatuses();
  return <Badge tone={LEAD_STATUS_TONES[status]}>{labelOf(status)}</Badge>;
}
