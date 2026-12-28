import { Skeleton } from '@/shared/components/ui/skeleton';
import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { formatNumber } from '@/shared/utils/format-currency';
import { cn } from '@/shared/utils/cn';
import { INVENTORY_TEXT, SUMMARY_LOOKS } from '../inventory.constants';
import type { InventorySummaryCardsProps } from '../inventory.types';
import { summaryItems } from '../inventory.utils';

/** One card, six numbers; it only shows them (the filter button filters the table). */
export function InventorySummaryCards({ summary }: InventorySummaryCardsProps) {
  if (!summary) return <Skeleton className="h-17 shrink-0" />;

  return (
    <section
      aria-label={INVENTORY_TEXT.SUMMARY}
      className="border-line rounded-card shadow-card divide-line grid shrink-0 grid-cols-2 divide-x border bg-white md:grid-cols-3 xl:grid-cols-6"
    >
      {summaryItems(summary).map((item) => {
        const { icon: Icon, tone } = SUMMARY_LOOKS[item.key];
        return (
          <div key={item.key} className="flex items-center gap-3 px-4 py-3">
            <span
              className={cn(
                'flex size-[34px] shrink-0 items-center justify-center rounded-lg',
                TONE_CLASSES[tone],
              )}
            >
              <Icon size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-xl leading-6 font-bold">{formatNumber(item.value)}</span>
              <span className="text-muted block truncate text-[12.5px]">{item.label}</span>
            </span>
          </div>
        );
      })}
    </section>
  );
}
