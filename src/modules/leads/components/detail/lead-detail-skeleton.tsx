import {
  Bone,
  ChatSkeleton,
  FieldsSkeleton,
  LoadingArea,
  RowsSkeleton,
} from '@/shared/components/ui/skeletons';

/** The lead page while it loads: header, tabs, deal cards, conversation and next steps. */
export function LeadDetailSkeleton() {
  return (
    <LoadingArea className="flex min-h-0 flex-1 flex-col gap-3 px-2 pt-1">
      <div className="flex items-center gap-4">
        <Bone className="size-13 rounded-full!" />
        <span className="flex flex-col gap-2">
          <Bone className="h-5 w-48" />
          <Bone className="h-3 w-72 max-w-full" />
          <Bone className="h-3 w-60 max-w-full" />
        </span>
        <Bone className="ml-auto h-8.5 w-64 max-md:hidden" />
      </div>
      <div className="border-line flex gap-6 overflow-hidden border-b pb-3">
        {Array.from({ length: 8 }, (_, index) => (
          <Bone key={index} className="h-4 w-20" />
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[264px_minmax(0,1fr)_320px] 2xl:grid-cols-[264px_minmax(0,1fr)_340px]">
        <div className="bg-panel rounded-card flex flex-col gap-5 overflow-hidden p-4 max-xl:hidden">
          <Bone className="h-4 w-28" />
          <FieldsSkeleton />
          <Bone className="h-4 w-36" />
          <FieldsSkeleton rows={4} />
          <Bone className="h-4 w-32" />
          <FieldsSkeleton rows={3} />
        </div>
        <ChatSkeleton />
        <div className="bg-panel rounded-card overflow-hidden p-1 max-md:hidden">
          <RowsSkeleton rows={7} hasAvatar />
        </div>
      </div>
    </LoadingArea>
  );
}
