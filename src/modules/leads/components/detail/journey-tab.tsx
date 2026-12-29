import { Check } from 'lucide-react';
import { Card } from '@/shared/components/ui/card';
import { Stepper } from '@/shared/components/ui/stepper';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { JOURNEY_STEPS } from '../../leads.constants';
import { JourneyNextStep } from './journey-next-step';
import { JOURNEY_TEXT } from './journey.constants';
import { journeyRowsOf } from './journey.utils';
import { NOTES_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';

/** Where the lead is, what moves it on, and when, by whom and how every step was reached. */
export function JourneyTab({ lead }: LeadSectionProps) {
  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-2">
      <Card padding="sm">
        <h2 className="mb-2 text-subheading font-bold">{NOTES_TEXT.JOURNEY}</h2>
        <Stepper steps={JOURNEY_STEPS} current={lead.journey_stage} />
      </Card>
      <JourneyNextStep lead={lead} />
      <Card padding="sm">
        <h2 className="mb-2 text-subheading font-bold">{JOURNEY_TEXT.HISTORY}</h2>
        <ol className="flex flex-col">
          {journeyRowsOf(lead).map((row) => (
            <li key={row.value} className="flex gap-3 pb-3 last:pb-0">
              <span
                className={cn(
                  'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                  row.state === 'done' && 'border-success bg-success text-white',
                  row.state === 'current' && 'border-success bg-white',
                  row.state === 'next' && 'border-slate-200 bg-slate-100',
                )}
              >
                {row.state === 'done' && <Check size={12} strokeWidth={3} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn('font-medium', row.state === 'next' && 'text-muted')}>
                  {row.label}
                  {row.state === 'current' && (
                    <span className="text-success ml-2 text-xs font-semibold">
                      {JOURNEY_TEXT.NOW}
                    </span>
                  )}
                </p>
                {row.state === 'next' ? (
                  <p className="text-muted text-xs">{JOURNEY_TEXT.NOT_YET}</p>
                ) : (
                  row.at && (
                    <p className="text-muted text-xs">
                      {row.how && <span className="text-ink">{row.how} · </span>}
                      {JOURNEY_TEXT.BY} {row.author} · {formatDateTime(row.at)}
                    </p>
                  )
                )}
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
