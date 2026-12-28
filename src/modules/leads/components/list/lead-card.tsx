import Link from 'next/link';
import { memo } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Stepper } from '@/shared/components/ui/stepper';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatDateTime } from '@/shared/utils/format-date';
import { LEAD_SOURCES, LEAD_STATUSES, LEADS_TEXT, LIST_JOURNEY_STEPS } from '../../leads.constants';
import { ContactIcons } from './contact-icons';
import type { LeadItemProps } from './lead-list.types';
import { NextActionCell } from './next-action-cell';

export const LeadCard = memo(function LeadCard({ lead }: LeadItemProps) {
  const status = LEAD_STATUSES[lead.status_code];
  const { appointment, vehicles } = lead;

  return (
    <article className="border-line rounded-card relative flex flex-col gap-3 border bg-white p-4 hover:bg-slate-50">
      <header className="flex items-center gap-3">
        <Avatar name={lead.name} />
        <div className="min-w-0 flex-1">
          {/* The link covers the whole card */}
          <Link
            href={leadPath(lead.id)}
            className="block truncate font-semibold after:absolute after:inset-0"
          >
            {lead.name}
          </Link>
          <p className="text-muted truncate text-xs">
            {LEAD_SOURCES[lead.source]} · {lead.owner?.name ?? LEADS_TEXT.UNASSIGNED}
          </p>
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </header>
      <Stepper steps={LIST_JOURNEY_STEPS} current={lead.journey_stage} variant="compact" />
      <p className="truncate">
        {vehicles[0] ?? LEADS_TEXT.NONE}
        {vehicles.length > 1 && (
          <span className="text-primary text-xs">
            {' '}
            +{vehicles.length - 1} {LEADS_TEXT.MORE}
          </span>
        )}
      </p>
      {appointment && (
        <p className="flex items-center gap-2">
          {formatDateTime(appointment.starts_at)}
          {appointment.is_confirmed && <Badge tone="success">{LEADS_TEXT.CONFIRMED}</Badge>}
        </p>
      )}
      <footer className="border-line mt-auto flex items-center justify-between gap-2 border-t pt-3">
        <NextActionCell lead={lead} />
        <span className="relative z-1">
          <ContactIcons lead={lead} />
        </span>
      </footer>
    </article>
  );
});
