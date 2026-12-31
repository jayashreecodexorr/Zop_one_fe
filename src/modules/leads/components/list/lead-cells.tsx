import { CalendarDays } from 'lucide-react';
import Link from 'next/link';
import type { TableCells } from '@/shared/components/ui/data-table.types';
import { DateCell } from '@/shared/components/ui/date-cell';
import { Badge } from '@/shared/components/ui/badge';
import { CHANNEL_LABELS } from '@/shared/constants/channels.constants';
import { leadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatCurrency } from '@/shared/utils/format-currency';
import { formatDateTime, formatShort } from '@/shared/utils/format-date';
import type { useLeadOptions } from '../../hooks/use-lead-options';
import { LEADS_TEXT } from '../../leads.constants';
import type { LeadListItem } from '../../leads.types';
import { LeadStatusBadge } from '../lead-status-badge';
import { SourceIcon } from '../source-icon';
import { AssigneesCell } from './assignees-cell';
import { ContactIcons } from './contact-icons';
import { NextActionCell } from './next-action-cell';

const budgetOf = ({ budget_min: min, budget_max: max }: LeadListItem): string =>
  [min, max].flatMap((amount) => (amount ? formatCurrency(amount) : [])).join(' – ') ||
  LEADS_TEXT.NONE;

/** How each column of the lead list looks; the backend only says which ones show. */
export const leadCellsOf = (
  labelOf: ReturnType<typeof useLeadOptions>['labelOf'],
): TableCells<LeadListItem> => ({
  customer: (lead) => (
    <span className="block leading-4">
      <Link
        href={leadPath(lead.id)}
        onClick={(event) => event.stopPropagation()}
        className={cn('block', lead.is_unread ? 'font-bold' : 'font-semibold')}
      >
        {lead.name}
      </Link>
      <span className="text-muted">{lead.phone || lead.email}</span>
    </span>
  ),
  source: ({ source_id: source }) => <SourceIcon source={source} />,
  status: ({ status_code: status }) => <LeadStatusBadge status={status} />,
  assigned_to: (lead) => <AssigneesCell lead={lead} />,
  vehicle_interest: ({ vehicles }) => (
    <span className="block leading-4">
      <span title={vehicles[0]} className="block max-w-44 truncate">
        {vehicles[0] ?? LEADS_TEXT.NONE}
      </span>
      {vehicles.length > 1 && (
        <span className="text-muted">
          + {vehicles.length - 1} {LEADS_TEXT.MORE}
        </span>
      )}
    </span>
  ),
  next_action: (lead) => <NextActionCell lead={lead} />,
  last_activity: ({ last_activity: last }) =>
    last ? (
      <span className="text-muted">
        {CHANNEL_LABELS[last.channel]} · {formatShort(last.at)}
      </span>
    ) : (
      LEADS_TEXT.NONE
    ),
  contact: (lead) => (
    <span onClick={(event) => event.stopPropagation()}>
      <ContactIcons lead={lead} />
    </span>
  ),
  appointment: ({ appointment }) =>
    appointment ? (
      <span className="flex items-center gap-2">
        <CalendarDays size={16} className="shrink-0" />
        {formatDateTime(appointment.starts_at)}
        {appointment.is_confirmed && <Badge tone="success">{LEADS_TEXT.CONFIRMED}</Badge>}
      </span>
    ) : (
      LEADS_TEXT.NONE
    ),
  created_at: ({ created_at: at }) => <DateCell at={at} />,
  updated_at: ({ updated_at: at }) => <DateCell at={at} />,
  lead_type: ({ lead_type: type }) => labelOf('lead_type', type),
  campaign: ({ campaign_id: campaign }) => labelOf('campaign', campaign),
  budget: budgetOf,
  bdc: ({ bdc = [] }) => bdc.map(({ name }) => name).join(', ') || LEADS_TEXT.NONE,
});
