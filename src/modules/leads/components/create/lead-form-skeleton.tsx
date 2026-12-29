import { CardSkeleton, FormSkeleton, LoadingArea } from '@/shared/components/ui/skeletons';

/** The four cards of the lead form while the lead loads. */
export function LeadFormSkeleton() {
  return (
    <LoadingArea className="grid flex-1 content-start gap-2 bg-slate-50 p-2 lg:grid-cols-2">
      {[2, 3, 2, 3].map((rows, index) => (
        <CardSkeleton key={index}>
          <FormSkeleton rows={rows} />
        </CardSkeleton>
      ))}
    </LoadingArea>
  );
}
