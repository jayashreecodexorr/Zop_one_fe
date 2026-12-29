import { COMMON_TEXT } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import type {
  BoneProps,
  CardSkeletonProps,
  FieldsSkeletonProps,
  LoadingAreaProps,
  RowsSkeletonProps,
  SplitSkeletonProps,
  TableSkeletonProps,
} from './skeletons.types';
import { Table } from './table';

/** Widths repeat, so the grey lines look like texts of different length. */
const WIDTHS = ['w-3/5', 'w-4/5', 'w-1/2', 'w-2/3', 'w-3/4'] as const;
const widthOf = (index: number) => WIDTHS[index % WIDTHS.length] ?? WIDTHS[0];
const times = (count: number) => Array.from({ length: count }, (_, index) => index);

/** One grey piece: a line, a picture or a button that is still loading. */
export function Bone({ className }: BoneProps) {
  return (
    <span
      aria-hidden
      className={cn('block shrink-0 animate-pulse rounded-md bg-slate-200/80', className)}
    />
  );
}

/** Around the pieces of one skeleton, so a screen reader says "Loading" once. */
export function LoadingArea({ className, children }: LoadingAreaProps) {
  return (
    <div role="status" aria-label={COMMON_TEXT.LOADING} className={className}>
      {children}
    </div>
  );
}

/** The real table with grey rows. */
export function TableSkeleton({
  headers,
  rows = 10,
  hasAvatar = false,
  hasCheckbox = false,
  isFlush = false,
}: TableSkeletonProps) {
  return (
    <LoadingArea className={cn('flex min-h-0 flex-col', isFlush && 'flex-1')}>
      <Table
        headers={headers.map(({ label, className }) => ({ label, className }))}
        leadingHeader={hasCheckbox && <Bone className="size-4" />}
        sort={undefined}
        onSort={() => undefined}
        isFlush={isFlush}
      >
        {times(rows).map((row) => (
          <tr key={row}>
            {hasCheckbox && (
              <td className="py-3 pr-1 pl-3">
                <Bone className="size-4" />
              </td>
            )}
            {headers.map(({ label }, column) => (
              <td key={label} className={cn('px-1.5 py-3', column === 0 && 'pl-3')}>
                <span className="flex min-w-12 items-center gap-2">
                  {hasAvatar && column === 0 && <Bone className="size-7 rounded-full!" />}
                  <Bone className={cn('h-3', widthOf(row + column))} />
                </span>
              </td>
            ))}
          </tr>
        ))}
      </Table>
    </LoadingArea>
  );
}

/** Lines of a list: an optional picture, two texts and something small on the right. */
export function RowsSkeleton({
  rows = 4,
  hasAvatar = false,
  isBoxed = false,
  className,
}: RowsSkeletonProps) {
  return (
    <LoadingArea
      className={cn('flex flex-col', isBoxed ? 'gap-2' : 'divide-line divide-y', className)}
    >
      {times(rows).map((row) => (
        <div
          key={row}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5',
            isBoxed && 'border-line rounded-md border bg-white',
          )}
        >
          {hasAvatar && <Bone className="size-9 rounded-full!" />}
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Bone className={cn('h-3', widthOf(row + 2))} />
            <Bone className={cn('h-2.5', widthOf(row))} />
          </span>
          <Bone className="h-4 w-10" />
        </div>
      ))}
    </LoadingArea>
  );
}

/** Labels with their values. */
export function FieldsSkeleton({ rows = 6, columns = 1 }: FieldsSkeletonProps) {
  return (
    <LoadingArea className={cn('grid gap-x-8 gap-y-3.5', columns === 2 && 'sm:grid-cols-2')}>
      {times(rows * columns).map((row) => (
        <span key={row} className="grid grid-cols-[2fr_3fr] gap-3">
          <Bone className="h-3 w-4/5" />
          <Bone className={cn('h-3', widthOf(row))} />
        </span>
      ))}
    </LoadingArea>
  );
}

/** A card with its title. */
export function CardSkeleton({ className, children }: CardSkeletonProps) {
  return (
    <div className={cn('border-line rounded-card border bg-white p-4', className)}>
      <Bone className="mb-4 h-4 w-36" />
      {children ?? <FieldsSkeleton />}
    </div>
  );
}

/** A small card of a board or a grid: who, what and a line below. */
export function TileSkeleton({ className }: BoneProps) {
  return (
    <div
      className={cn(
        'border-line flex shrink-0 flex-col justify-between gap-3 rounded-lg border bg-white p-3',
        className,
      )}
    >
      <span className="flex items-center gap-2">
        <Bone className="size-7 rounded-full!" />
        <Bone className="h-3.5 w-1/2" />
      </span>
      <Bone className="h-3 w-4/5" />
      <Bone className="h-3 w-2/5" />
    </div>
  );
}

/** Messages of a chat, from both sides. */
export function ChatSkeleton() {
  return (
    <LoadingArea className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4">
      {['w-2/5', 'w-1/2', 'w-1/3', 'w-3/5', 'w-2/5'].map((width, index) => {
        const isOwn = index % 2 === 1;
        return (
          <span key={index} className={cn('flex gap-2', isOwn && 'flex-row-reverse')}>
            <Bone className="size-8 rounded-full!" />
            <Bone className={cn('h-14 rounded-xl!', width)} />
          </span>
        );
      })}
    </LoadingArea>
  );
}

/** A page in two columns: the record on the left, its cards on the right. */
export function SplitSkeleton({ className, hasPhoto = false }: SplitSkeletonProps) {
  return (
    <LoadingArea className={cn('grid min-h-0 flex-1 gap-2', className)}>
      <div className="flex min-w-0 flex-col gap-5 p-4">
        <span className="flex items-center gap-3">
          <Bone className="h-5 w-44" />
          <Bone className="ml-auto h-8 w-28" />
        </span>
        {hasPhoto && (
          <span className="flex flex-wrap gap-4">
            <Bone className="aspect-4/3 w-full max-w-photo rounded-xl!" />
            <span className="min-w-48 flex-1">
              <FieldsSkeleton />
            </span>
          </span>
        )}
        <FieldsSkeleton rows={5} columns={2} />
        <Bone className="h-4 w-36" />
        <FieldsSkeleton rows={4} columns={2} />
      </div>
      <div className="bg-panel rounded-card flex min-w-0 flex-col gap-5 p-4">
        <Bone className="h-5 w-36" />
        <FieldsSkeleton rows={4} />
        <Bone className="h-4 w-32" />
        <FieldsSkeleton rows={3} />
        <Bone className="h-4 w-40" />
        <FieldsSkeleton rows={3} />
      </div>
    </LoadingArea>
  );
}

/** Forms: labels above their fields. */
export function FormSkeleton({ rows = 3, columns = 2 }: FieldsSkeletonProps) {
  return (
    <LoadingArea className={cn('grid gap-4', columns === 2 && 'sm:grid-cols-2')}>
      {times(rows * columns).map((field) => (
        <span key={field} className="flex flex-col gap-2">
          <Bone className="h-3 w-24" />
          <Bone className="h-9 w-full" />
        </span>
      ))}
    </LoadingArea>
  );
}
