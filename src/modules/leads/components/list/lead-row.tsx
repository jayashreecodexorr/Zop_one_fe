import { CalendarDays } from 'lucide-react';
import Link from 'next/link';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { memo } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { CHANNEL_LABELS } from '@/shared/constants/channels.constants';
import { leadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatDateTime, formatShort } from '@/shared/utils/format-date';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { LEADS_TEXT, WIDE_ONLY } from '../../leads.constants';
import { JourneyLine } from '../journey-line';
import { LeadStatusBadge } from '../lead-status-badge';
import { ContactIcons } from './contact-icons';
import type { LeadRowProps } from './lead-list.types';
import { NextActionCell } from './next-action-cell';

const CELL = 'px-1.5 py-0.5 leading-4';

export const LeadRow = memo(function LeadRow({ lead, isSelected, onToggle }: LeadRowProps) {
  const router = useAppRouter();
  const { labelOf } = useLeadOptions();
  const { owner, appointment, last_activity: lastActivity, vehicles } = lead;

  return (
    <tr
      onClick={() => router.push(leadPath(lead.id))}
      className={cn('h-[42px] cursor-pointer hover:bg-slate-50', isSelected && 'bg-tint/40')}
    >
      <td className="py-0.5 pr-1 pl-3" onClick={(event) => event.stopPropagation()}>
        <input
          type="checkbox"
          aria-label={`${LEADS_TEXT.SELECT} ${lead.name}`}
          checked={isSelected}
          onChange={() => onToggle(lead.id)}
          className="accent-primary block size-3.5"
        />
      </td>
      <td className={CELL}>
        <Link
          href={leadPath(lead.id)}
          onClick={(event) => event.stopPropagation()}
          className={cn('flex items-center gap-2', lead.is_unread ? 'font-bold' : 'font-medium')}
        >
          {lead.name}
        </Link>
      </td>
      <td className={CELL} onClick={(event) => event.stopPropagation()}>
        <ContactIcons lead={lead} />
      </td>
      <td className={CELL}>
        {owner ? (
          <span className="flex items-center gap-1.5">
            <Avatar name={owner.name} size="xs" />
            {owner.name}
          </span>
        ) : (
          <span className="text-muted">{LEADS_TEXT.UNASSIGNED}</span>
        )}
      </td>
      <td className={CELL}>
        {labelOf('lead_source', lead.source_id)}
        <span className="text-muted block">
          {lead.campaign_id && labelOf('campaign', lead.campaign_id)}
        </span>
      </td>
      <td className={CELL}>
        <LeadStatusBadge status={lead.status_code} />
      </td>
      <td className={CELL}>
        <JourneyLine journey={lead.journey} variant="compact" />
      </td>
      <td className={CELL}>
        <span className="block max-w-36 truncate max-[1400px]:max-w-24">
          {vehicles[0] ?? LEADS_TEXT.NONE}
        </span>
        {vehicles.length > 1 && (
          <span className="text-muted">
            + {vehicles.length - 1} {LEADS_TEXT.MORE}
          </span>
        )}
      </td>
      <td className={CELL}>
        {appointment ? (
          <span className="flex items-center gap-2">
            <CalendarDays size={16} className="text-primary shrink-0" />
            <span>
              {formatDateTime(appointment.starts_at)}
              {appointment.is_confirmed && (
                <span className="block">
                  <Badge tone="success">{LEADS_TEXT.CONFIRMED}</Badge>
                </span>
              )}
            </span>
          </span>
        ) : (
          LEADS_TEXT.NONE
        )}
      </td>
      <td className={CELL}>
        <NextActionCell lead={lead} />
      </td>
      <td className={cn(CELL, WIDE_ONLY)}>
        {lastActivity
          ? `${CHANNEL_LABELS[lastActivity.channel]} • ${formatShort(lastActivity.at)}`
          : LEADS_TEXT.NONE}
      </td>
    </tr>
  );
});
