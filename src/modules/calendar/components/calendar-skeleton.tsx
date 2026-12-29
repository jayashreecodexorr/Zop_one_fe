import { Card } from '@/shared/components/ui/card';
import { Bone, LoadingArea } from '@/shared/components/ui/skeletons';
import { DAYS_IN_WEEK } from '../calendar.constants';

const HOURS = 8;

/** The whole page before the opening hours are known: toolbar, mini month and the week. */
export function CalendarSkeleton() {
  return (
    <LoadingArea className="flex min-h-0 flex-1 flex-col gap-3">
      <span className="flex items-center gap-3">
        <Bone className="h-9 w-20" />
        <Bone className="h-6 w-44" />
        <Bone className="ml-auto h-9 w-28" />
      </span>
      <div className="flex min-h-0 flex-1 gap-3">
        <div className="flex w-56 shrink-0 flex-col gap-4 max-lg:hidden">
          <Bone className="h-10 w-28 rounded-full!" />
          <Bone className="h-48 w-full" />
          <Bone className="h-4 w-32" />
          <Bone className="h-4 w-28" />
          <Bone className="h-4 w-36" />
        </div>
        <Card padding="none" className="flex min-w-0 flex-1 overflow-hidden pl-14">
          {Array.from({ length: DAYS_IN_WEEK }, (_, day) => (
            <div key={day} className="border-line flex min-w-0 flex-1 flex-col border-l">
              <span className="border-line flex flex-col items-center gap-2 border-b py-2.5">
                <Bone className="h-2.5 w-8" />
                <Bone className="size-8 rounded-full!" />
              </span>
              {Array.from({ length: HOURS }, (_unused, hour) => (
                <span key={hour} className="border-line block h-16 shrink-0 border-b p-1">
                  {(hour + day) % 3 === 0 && <Bone className="h-12" />}
                </span>
              ))}
            </div>
          ))}
        </Card>
      </div>
    </LoadingArea>
  );
}
