import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/utils/cn';
import { ENGAGEMENTS } from '../../lead-profile.constants';
import type { EngagementBadgeProps } from '../../lead-profile.types';

/** How much the customer talks back; the backend works it out from their last reply. */
export function EngagementBadge({ engagement }: EngagementBadgeProps) {
  const { label, tone } = ENGAGEMENTS[engagement];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={cn(
          'size-2 rounded-full',
          tone === 'success' ? 'bg-success' : tone === 'danger' ? 'bg-danger' : 'bg-slate-400',
        )}
      />
      <Badge tone={tone}>{label}</Badge>
    </span>
  );
}
