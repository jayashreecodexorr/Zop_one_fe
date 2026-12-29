import { Bone, CardSkeleton, FieldsSkeleton, LoadingArea } from '@/shared/components/ui/skeletons';

/** A vehicle while it loads: photo, name, numbers, tabs and the details. */
export function VehiclePageSkeleton() {
  return (
    <LoadingArea className="flex flex-col gap-4 px-2 pt-1">
      <div className="flex flex-wrap items-center gap-4">
        <Bone className="h-24 w-36 rounded-xl!" />
        <span className="flex flex-1 flex-col gap-3">
          <Bone className="h-5 w-64 max-w-full" />
          <Bone className="h-3 w-48" />
          <Bone className="h-3 w-40" />
        </span>
        <Bone className="h-20 w-96 max-w-full rounded-xl!" />
      </div>
      <div className="border-line flex gap-6 overflow-hidden border-b pb-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Bone key={index} className="h-4 w-20" />
        ))}
      </div>
      <div className="grid gap-2 lg:grid-cols-[2fr_1fr]">
        <CardSkeleton>
          <FieldsSkeleton rows={11} columns={2} />
        </CardSkeleton>
        <CardSkeleton />
      </div>
    </LoadingArea>
  );
}
