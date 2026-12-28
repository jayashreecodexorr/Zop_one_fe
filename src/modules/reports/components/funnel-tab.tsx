import { Card } from '@/shared/components/ui/card';
import { REPORTS_TEXT } from '../reports.constants';
import type { ReportTabProps } from '../reports.types';
import { percentOf } from '../reports.utils';

/** Each bar is as wide as its share of the leads; the label says how many of the step before went on. */
export function FunnelTab({ report }: ReportTabProps) {
  const top = report.funnel[0]?.count ?? 0;
  return (
    <Card title={REPORTS_TEXT.FUNNEL}>
      <ol className="flex flex-col gap-2.5">
        {report.funnel.map(({ label, count }, index) => {
          const before = report.funnel[index - 1]?.count;
          return (
            <li key={label} className="grid grid-cols-[7rem_1fr] items-center gap-3 text-xs">
              <span className="font-medium">{label}</span>
              <span className="flex items-center gap-2">
                <span
                  className="bg-primary h-7 min-w-8 rounded-md px-2 py-1.5 font-semibold text-white"
                  style={{ width: `${top ? Math.max((count / top) * 100, 4) : 0}%` }}
                >
                  {count}
                </span>
                {before !== undefined && (
                  <span className="text-muted whitespace-nowrap">
                    {percentOf(count, before)}% {REPORTS_TEXT.FROM_PREVIOUS}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
