import { Building2, Plus } from 'lucide-react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { Select } from '@/shared/components/ui/select';
import { newLeadPath } from '@/shared/constants/routes.constants';
import { leadDotOf } from '@/shared/constants/status-colors.constants';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { useLeadStatuses } from '../../hooks/use-lead-statuses';
import { JourneyLine } from '../journey-line';
import { EngagementBadge } from '../profile/engagement-badge';
import { LeadContact } from './lead-contact';
import { CLOSED_LEAD_ACTIONS, DETAIL_TEXT, LEAD_ACTIONS } from './lead-detail.constants';
import type { LeadHeaderProps } from './lead-detail.types';
import { isOpenLead } from './lead-flow.constants';
import { useTickStep } from './use-tick-step';

export function LeadHeader({ lead, onStatusChange, onAction }: LeadHeaderProps) {
  const { status_code: status } = lead;
  const isOpen = isOpenLead(status);
  const { labelOf, openOptionsOf } = useLeadStatuses();
  const { labelOf: nameOf } = useLeadOptions();
  const label = labelOf(status);
  const { tick, isSaving } = useTickStep(lead.id);

  const subsource = lead.fields?.subsource_id;
  const origin = [
    lead.lead_number && `${DETAIL_TEXT.LEAD} ${lead.lead_number}`,
    lead.dealership,
    `${DETAIL_TEXT.SOURCE}: ${nameOf('lead_source', lead.source_id)}`,
    subsource && `${DETAIL_TEXT.SUBSOURCE}: ${nameOf('lead_subsource', subsource)}`,
    lead.campaign_id && `${DETAIL_TEXT.CAMPAIGN}: ${nameOf('campaign', lead.campaign_id)}`,
  ];

  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3 xl:flex-nowrap">
      <div className="flex min-w-0 flex-1 basis-80 items-center gap-3">
        <Avatar name={lead.name} size="xl" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-title font-bold">{lead.name}</h1>
            <EngagementBadge engagement={lead.engagement} />
          </div>
          <LeadContact lead={lead} />
          <p className="mt-0.5 flex items-start gap-1.5 text-xs">
            <Building2 size={13} className="text-muted mt-px shrink-0" />
            <span>{origin.filter(Boolean).join(' • ')}</span>
          </p>
        </div>
      </div>
      <div className="max-xl:order-last max-xl:w-full xl:w-96 2xl:w-120">
        <JourneyLine
          journey={lead.journey}
          milestones={lead.milestones}
          onTick={isOpen && !isSaving ? tick : undefined}
        />
      </div>
      <div className="flex items-center gap-2">
        {isOpen ? (
          <>
            <Select
              label={DETAIL_TEXT.HEADER_STATUS}
              options={openOptionsOf(status)}
              value={status}
              onChange={onStatusChange}
            />
            <Button variant="dark" onClick={() => onAction('Mark as Sold')}>
              {DETAIL_TEXT.MARK_SOLD}
            </Button>
          </>
        ) : (
          <>
            <Badge tone="neutral" dot={leadDotOf(status)}>
              {status === 'junk_lead' ? label : `${label} ${DETAIL_TEXT.LEAD}`}
            </Badge>
            <ButtonLink href={newLeadPath(lead.id)} variant="outline">
              <Plus size={16} />
              {DETAIL_TEXT.NEW_LEAD_FOR_CUSTOMER}
            </ButtonLink>
          </>
        )}
        <ActionMenu
          label={DETAIL_TEXT.ACTIONS}
          actions={isOpen ? LEAD_ACTIONS : CLOSED_LEAD_ACTIONS}
          onSelect={onAction}
          hasBorder
        />
      </div>
    </header>
  );
}
