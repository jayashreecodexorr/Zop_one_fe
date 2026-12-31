import { Check, Minus } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { JourneyLine } from '../journey-line';
import { JourneyNextStep } from './journey-next-step';
import { JOURNEY_TEXT } from './journey.constants';
import { journeyRowsOf } from './journey.utils';
import { NOTES_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';
import { isOpenLead } from './lead-flow.constants';
import { useTickStep } from './use-tick-step';

/** Where the lead is, what moves it on, and when, by whom and how every step was reached. */
export function JourneyTab({ lead }: LeadSectionProps) {
  const { tick, isSaving } = useTickStep(lead.id);
  const isOpen = isOpenLead(lead.status_code);
  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-2">
      <Card padding="sm">
        <h2 className="mb-2 text-subheading font-bold">{NOTES_TEXT.JOURNEY}</h2>
        <JourneyLine journey={lead.journey} milestones={lead.milestones} />
      </Card>
      <JourneyNextStep lead={lead} />
      <Card padding="sm">
        <h2 className="mb-2 text-subheading font-bold">{JOURNEY_TEXT.HISTORY}</h2>
        <ol className="flex flex-col">
          {journeyRowsOf(lead).map((row) => (
            <li key={row.code} className="flex gap-3 pb-3 last:pb-0">
              <span
                className={cn(
                  'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                  row.state === 'done' && 'border-success bg-success text-white',
                  row.state === 'skipped' && 'border-slate-300 bg-slate-300 text-white',
                  row.state === 'pending' && 'border-slate-300 bg-white',
                )}
              >
                {row.state === 'done' && <Check size={12} strokeWidth={3} />}
                {row.state === 'skipped' && <Minus size={12} strokeWidth={3} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn('font-medium', row.state !== 'done' && 'text-muted')}>
                  {row.label}
                  {row.code === (lead.stage?.id ?? lead.journey_stage) && (
                    <span className="text-success ml-2 text-xs font-semibold">
                      {JOURNEY_TEXT.NOW}
                    </span>
                  )}
                </p>
                {row.state !== 'done' ? (
                  <p className="text-muted text-xs">
                    {row.state === 'skipped' ? JOURNEY_TEXT.SKIPPED : JOURNEY_TEXT.NOT_YET}
                  </p>
                ) : (
                  row.at && (
                    <p className="text-muted text-xs">
                      {row.how && <span className="text-ink">{row.how} · </span>}
                      {row.author && `${JOURNEY_TEXT.BY} ${row.author} · `}
                      {formatDateTime(row.at)}
                    </p>
                  )
                )}
              </div>
              {isOpen && row.is_manual && (
                <Button variant="outline" size="sm" disabled={isSaving} onClick={() => tick(row)}>
                  {row.state === 'done' ? JOURNEY_TEXT.UNDO : JOURNEY_TEXT.MARK_DONE}
                </Button>
              )}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
