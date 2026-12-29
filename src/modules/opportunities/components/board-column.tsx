import { useDroppable } from '@dnd-kit/core';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import { OPPORTUNITY_TEXT, STAGES } from '../opportunities.constants';
import type { BoardColumnProps } from '../opportunities.types';
import { DraggableCard } from './opportunity-card';

const LOADING_CARDS = 3;

export function BoardColumn({ stage, count, items, isLoading, onOpenDialog }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const { label, dot } = STAGES[stage];

  return (
    <section
      ref={setNodeRef}
      aria-label={label}
      className={cn(
        'flex min-h-0 w-64 shrink-0 flex-col rounded-xl bg-slate-100/80 transition-colors md:w-auto md:min-w-52 md:flex-1',
        isOver && 'bg-tint ring-primary/40 ring-2',
      )}
    >
      <header className="flex items-center gap-2 px-3 py-2.5 text-xs font-semibold">
        <span className={cn('size-2 rounded-full', dot)} />
        {label}
        <span className="text-muted ml-auto rounded-full bg-white px-2 py-0.5 text-caption">
          {count}
        </span>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
        {isLoading &&
          Array.from({ length: LOADING_CARDS }, (_, index) => (
            <Skeleton key={index} className="h-28 shrink-0 rounded-lg" />
          ))}
        {!isLoading && items.length === 0 && (
          <p className="text-muted py-6 text-center text-xs">{OPPORTUNITY_TEXT.EMPTY_COLUMN}</p>
        )}
        {items.map((card) => (
          <DraggableCard key={card.lead_id} card={card} onOpenDialog={onOpenDialog} />
        ))}
      </div>
    </section>
  );
}
