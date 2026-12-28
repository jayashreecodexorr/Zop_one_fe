import { ArrowLeft, Building2 } from 'lucide-react';
import Link from 'next/link';
import {
  EngagementBadge,
  FlagButton,
  HEADER_STATUS_OPTIONS,
  LeadContact,
  useUpdateLeadMutation,
} from '@/modules/leads';
import { Avatar } from '@/shared/components/ui/avatar';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Select } from '@/shared/components/ui/select';
import { leadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/utils/notify';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { InboxLeadHeaderProps } from './conversations-props.types';
import { InboxJourney } from './inbox-journey';

/** The customer: name with engagement, lead status and flag; where and how to reach them below. */
export function InboxLeadHeader({ lead, isPanelOpen, onBack }: InboxLeadHeaderProps) {
  const [updateLead] = useUpdateLeadMutation();
  const openStatus = HEADER_STATUS_OPTIONS.find(({ value }) => value === lead.status_code)?.value;

  return (
    <header className="mb-1 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
      <IconButton
        icon={ArrowLeft}
        label={CONVERSATION_TEXT.BACK}
        onClick={onBack}
        className="lg:hidden"
      />
      <Avatar name={lead.name} size="lg" isSolid />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={leadPath(lead.id)} className="hover:text-primary">
            <h1 className="text-title font-bold">{lead.name}</h1>
          </Link>
          <EngagementBadge engagement={lead.engagement} />
          {openStatus && (
            <Select
              label={CONVERSATION_TEXT.STATUS}
              options={HEADER_STATUS_OPTIONS}
              value={openStatus}
              onChange={(status) =>
                void updateLead({ id: lead.id, body: { status_code: status } }).then(({ error }) =>
                  error
                    ? notify.error(error.message)
                    : notify.success(CONVERSATION_TEXT.STATUS_SAVED),
                )
              }
              hasDot
            />
          )}
          <FlagButton lead={lead} />
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
          <span className="flex items-center gap-1.5">
            <Building2 size={13} className="text-muted shrink-0" />
            {lead.dealership}
          </span>
          <LeadContact lead={lead} />
        </div>
      </div>
      {/* Beside the header in the open side panel; here when the panel is closed or hidden */}
      <InboxJourney lead={lead} className={cn('w-full', isPanelOpen && 'min-[1400px]:hidden')} />
    </header>
  );
}
