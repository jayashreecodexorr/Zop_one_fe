import { Bone, LoadingArea } from '@/shared/components/ui/skeletons';
import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { formatNumber } from '@/shared/utils/format-currency';
import { cn } from '@/shared/utils/cn';
import { INVENTORY_TEXT, SUMMARY_LOOKS } from '../inventory.constants';
import type { InventorySummaryCardsProps } from '../inventory.types';
import { summaryItems } from '../inventory.utils';

/** One card, six numbers; it only shows them (the filter button filters the table). */
export function InventorySummaryCards({ summary }: InventorySummaryCardsProps) {
  if (!summary) {
    return (
      <LoadingArea className="border-line rounded-card divide-line grid shrink-0 grid-cols-2 divide-x border bg-white md:grid-cols-3 xl:grid-cols-6">
        {Object.keys(SUMMARY_LOOKS).map((key) => (
          <span key={key} className="flex items-center gap-3 px-4 py-3">
            <Bone className="size-[34px]" />
            <span className="flex flex-col gap-2 py-1">
              <Bone className="h-4 w-10" />
              <Bone className="h-2.5 w-16" />
            </span>
          </span>
        ))}
      </LoadingArea>
    );
  }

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
              <span className="text-muted block truncate text-xs">{item.label}</span>
            </span>
          </div>
        );
      })}
    </section>
  );
}
