import { FormSkeleton, LoadingArea } from '@/shared/components/ui/skeletons';

/** The lead form while the lead loads. */
export function LeadFormSkeleton() {
  return (
    <LoadingArea className="flex flex-1 flex-col gap-8 bg-white p-5">
      {[3, 4, 4].map((rows, index) => (
        <FormSkeleton key={index} rows={rows} />
      ))}
    </LoadingArea>
  );
}
