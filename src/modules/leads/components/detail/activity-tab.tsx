import { ErrorState } from '@/shared/components/ui/empty-state';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { withActivity } from '../../lead-activity.utils';
import { useGetLeadActivityQuery } from '../../lead-notes.api';
import type { LeadSectionProps } from './lead-detail.types';
import { LogCard } from './log-card';

/** Every change of the lead and of its tasks, inquiries, calls and files. */
export function ActivityTab({ lead }: LeadSectionProps) {
  const { data: activity, error, refetch } = useGetLeadActivityQuery(lead.id);

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;

  if (!activity) {
    return (
      <div className="p-2">
        <RowsSkeleton rows={6} hasAvatar isBoxed />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-2">
      <LogCard journey={lead.journey} log={withActivity(lead.log, activity)} />
    </div>
  );
}
