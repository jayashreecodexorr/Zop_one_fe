import {
  CalendarCheck,
  ChartSpline,
  ChevronRight,
  History,
  SquarePen,
  UserRound,
} from 'lucide-react';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { JOURNEY_STEPS, LEAD_STATUSES } from '../../leads.constants';
import type { LeadLogEntry } from '../../leads.types';
import { DETAIL_TEXT } from './lead-detail.constants';
import { LEAD_EVENTS } from './lead-flow.constants';
import type { LogCardProps } from './lead-detail.types';

/** The side card shows the latest changes; the Activity tab shows all of them. */
const LOG_SIZE = 5;

const PERSON = { icon: UserRound, className: 'bg-tint text-primary' } as const;
const NOTE = { icon: SquarePen, className: 'bg-amber-100 text-amber-600' } as const;
const LOG_ICONS = {
  status: PERSON,
  assigned: PERSON,
  note_pinned: NOTE,
  journey: { icon: ChartSpline, className: 'bg-emerald-100 text-emerald-600' },
  event: { icon: CalendarCheck, className: 'bg-sky-100 text-sky-600' },
} as const;

const logText = (entry: LeadLogEntry): string => {
  switch (entry.type) {
    case 'status': {
      const from = entry.from ? LEAD_STATUSES[entry.from].label : DETAIL_TEXT.NEW;
      return `${DETAIL_TEXT.STATUS_CHANGED}: ${from} → ${LEAD_STATUSES[entry.status].label}`;
    }
    case 'assigned':
      return `${DETAIL_TEXT.ASSIGNED} ${entry.assignees.map(({ name, title }) => `${name} (${title})`).join(', ')}`;
    case 'note_pinned':
      return DETAIL_TEXT.NOTE_PINNED;
    case 'journey':
      return `${DETAIL_TEXT.JOURNEY} ${JOURNEY_STEPS.find(({ value }) => value === entry.stage)?.label ?? entry.stage}`;
    case 'event':
      return [LEAD_EVENTS[entry.event], entry.detail].filter(Boolean).join(': ');
  }
};

export function LogCard({ log, onOpenTab }: LogCardProps) {
  return (
    <Card
      title={DETAIL_TEXT.LOG}
      icon={History}
      padding="sm"
      className="flex grow flex-col"
      action={
        onOpenTab && (
          <button
            type="button"
            onClick={() => onOpenTab('activity')}
            className="hover:text-primary flex items-center gap-1 text-xs font-medium"
          >
            {DETAIL_TEXT.VIEW_ALL}
            <ChevronRight size={14} />
          </button>
        )
      }
    >
      <ul className="flex flex-1 flex-col gap-1 text-[11px]">
        {(onOpenTab ? log.slice(-LOG_SIZE) : log).map((entry) => {
          const { icon: Icon, className } = LOG_ICONS[entry.type];
          const text = logText(entry);
          return (
            <li key={entry.id} className="flex max-h-7 flex-1 items-center gap-2">
              <span
                className={cn(
                  'flex size-4.5 shrink-0 items-center justify-center rounded',
                  className,
                )}
              >
                <Icon size={12} />
              </span>
              <span title={text} className="min-w-0 flex-1 truncate">
                {text} <span className="text-muted">• {entry.author}</span>
              </span>
              <time dateTime={entry.at} className="text-muted shrink-0">
                {formatDateTime(entry.at)}
              </time>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
