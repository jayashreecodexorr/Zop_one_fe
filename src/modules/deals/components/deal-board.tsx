import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import { DEAL_STAGE_ORDER, DEAL_STAGES, DEALS_TEXT } from '../deals.constants';
import type { DealBoardProps } from '../deals.types';
import { DealCard } from './deal-card';

const LOADING_CARDS = 2;

export function DealBoard({ list, focus }: DealBoardProps) {
  return (
    <div className="flex min-h-[60vh] flex-1 gap-2 overflow-x-auto pb-1 md:min-h-0">
      {DEAL_STAGE_ORDER.map((stage) => {
        const { label, dot } = DEAL_STAGES[stage];
        const items = list?.items.filter((deal) => deal.stage === stage) ?? [];
        return (
          <section
            key={stage}
            aria-label={label}
            className={cn(
              'flex min-h-0 w-64 shrink-0 flex-col rounded-xl bg-slate-100/80 md:w-auto md:min-w-56 md:flex-1',
              focus === stage && 'bg-tint ring-primary/40 ring-2',
            )}
          >
            <header className="flex items-center gap-2 px-3 py-2.5 text-xs font-semibold">
              <span className={cn('size-2 rounded-full', dot)} />
              {label}
              <span className="text-muted ml-auto rounded-full bg-white px-2 py-0.5 text-caption">
                {list?.stages.find((column) => column.stage === stage)?.count ?? 0}
              </span>
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
              {!list &&
                Array.from({ length: LOADING_CARDS }, (_, index) => (
                  <Skeleton key={index} className="h-32 shrink-0 rounded-lg" />
                ))}
              {list && items.length === 0 && (
                <p className="text-muted py-6 text-center text-xs">{DEALS_TEXT.EMPTY_COLUMN}</p>
              )}
              {items.map((deal) => (
                <DealCard key={deal.id} deal={deal} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
