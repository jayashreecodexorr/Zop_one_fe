import { useEffect, useMemo, useRef } from 'react';
import { groupByDay } from '../conversations.utils';
import type { TimelineProps } from './conversations-props.types';
import { TimelineItem } from './timeline-item';

export function Timeline({ events, leadId, onRetry }: TimelineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const days = useMemo(() => groupByDay(events), [events]);
  const lastId = events.at(-1)?.id;

  // Show the newest message when the conversation opens and after sending
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lastId]);

  return (
    <div ref={ref} className="flex-1 overflow-y-auto px-3 pb-2 [scrollbar-width:thin]">
      {days.map(({ heading, events: dayEvents }) => (
        <section key={heading} className="flex flex-col gap-1.5">
          <h3 className="before:bg-line after:bg-line mt-1.5 flex items-center text-caption font-medium before:h-px before:flex-1 after:h-px after:flex-1">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5">{heading}</span>
          </h3>
          {dayEvents.map((event) => (
            <TimelineItem key={event.id} event={event} leadId={leadId} onRetry={onRetry} />
          ))}
        </section>
      ))}
    </div>
  );
}
