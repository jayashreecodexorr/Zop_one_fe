import { Bone, LoadingArea } from '../ui/skeletons';

const MENU_ITEMS = 9;

/** The sidebar and the header while the user is loading, in place of an empty screen. */
export function AppShellSkeleton() {
  return (
    <LoadingArea className="flex min-h-dvh">
      <div className="bg-sidebar w-sidebar flex h-dvh shrink-0 flex-col gap-5 p-4 max-lg:hidden">
        <Bone className="h-7 w-28" />
        <Bone className="h-12 w-full rounded-xl!" />
        {Array.from({ length: MENU_ITEMS }, (_, index) => (
          <span key={index} className="flex items-center gap-3">
            <Bone className="size-5" />
            <Bone className="h-3.5 w-24" />
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-header flex items-center gap-4 px-4">
          <Bone className="h-6 w-32" />
          <Bone className="mx-auto h-9 w-full max-w-xl rounded-xl! max-sm:hidden" />
          <Bone className="size-8 rounded-full!" />
        </div>
      </div>
    </LoadingArea>
  );
}
