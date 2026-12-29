import { Bone, LoadingArea, TableSkeleton } from '@/shared/components/ui/skeletons';
import { LEAD_COLUMNS } from '../../leads.constants';
import type { LeadListSkeletonProps } from './lead-list.types';

const CARDS = 8;

/** The leads while they load, as rows or as cards, whichever is shown. */
export function LeadListSkeleton({ isGrid }: LeadListSkeletonProps) {
  if (!isGrid) return <TableSkeleton headers={LEAD_COLUMNS} rows={12} hasCheckbox isFlush />;
  return (
    <LoadingArea className="grid min-h-0 flex-1 content-start gap-2 overflow-hidden p-2 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {Array.from({ length: CARDS }, (_, index) => (
        <div key={index} className="border-line rounded-card flex flex-col gap-4 border p-4">
          <span className="flex items-center gap-3">
            <Bone className="size-9 rounded-full!" />
            <span className="flex flex-1 flex-col gap-2">
              <Bone className="h-3.5 w-2/3" />
              <Bone className="h-2.5 w-1/2" />
            </span>
          </span>
          <Bone className="h-2 w-full" />
          <Bone className="h-3 w-3/5" />
          <Bone className="h-3 w-4/5" />
        </div>
      ))}
    </LoadingArea>
  );
}
