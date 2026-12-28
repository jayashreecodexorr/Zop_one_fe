import { Activity } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { ENGAGEMENTS } from '../../lead-profile.constants';
import type { EngagementBadgeProps } from '../../lead-profile.types';

/** How much the customer talks back; the backend works it out from their last reply. */
export function EngagementBadge({ engagement }: EngagementBadgeProps) {
  const { label, tone } = ENGAGEMENTS[engagement];
  return (
    <Badge tone={tone} icon={Activity}>
      {label}
    </Badge>
  );
}
