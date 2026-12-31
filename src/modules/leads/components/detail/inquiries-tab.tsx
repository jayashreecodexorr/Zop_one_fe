import { Car, Inbox, Plus } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { CHANNEL_LABELS } from '@/shared/constants/channels.constants';
import { formatDateTime } from '@/shared/utils/format-date';
import { useGetLeadInquiriesQuery } from '../../lead-notes.api';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { InquiryDialog } from './inquiry-dialog';
import { INQUIRY_TEXT, NOTES_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';

/** Every time the customer asked, newest first: where from, the vehicle and what they wrote. */
export function InquiriesTab({ lead }: LeadSectionProps) {
  const { data: inquiries, error, refetch } = useGetLeadInquiriesQuery(lead.id);
  const { labelOf } = useLeadOptions();
  const canChange = useCan('leads.update');
  const [isAdding, setIsAdding] = useState(false);

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;

  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-2">
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-subheading font-bold">
          {NOTES_TEXT.INQUIRIES} ({inquiries?.length ?? lead.tab_counts.inquiries})
        </h2>
        {canChange && (
          <Button size="sm" variant="outline" onClick={() => setIsAdding(true)}>
            <Plus size={14} />
            {INQUIRY_TEXT.ADD}
          </Button>
        )}
      </header>
      {!inquiries && <RowsSkeleton rows={3} hasAvatar isBoxed />}
      {inquiries?.length === 0 && (
        <p className="text-muted py-6 text-center text-xs">{NOTES_TEXT.NO_INQUIRIES}</p>
      )}
      <ul className="flex flex-col gap-2">
        {inquiries?.map((inquiry) => {
          const { id, channel, vehicle, message, inquiry_type: type } = inquiry;
          const facts = [
            labelOf('lead_source', inquiry.source_id),
            inquiry.campaign_id && labelOf('campaign', inquiry.campaign_id),
            channel && CHANNEL_LABELS[channel],
            type && labelOf('inquiry_type', type),
          ];
          return (
            <li key={id} className="border-line flex gap-2.5 rounded-md border bg-white px-3 py-2">
              <span className="bg-page flex size-8 shrink-0 items-center justify-center rounded-md">
                {channel ? (
                  <ChannelIcon channel={channel} size={16} />
                ) : (
                  <Inbox size={16} className="text-muted" />
                )}
              </span>
              <div className="min-w-0 flex-1 text-xs">
                <p className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-medium">{facts.filter(Boolean).join(' • ')}</span>
                  <span className="text-muted">{formatDateTime(inquiry.received_at)}</span>
                </p>
                {vehicle && (
                  <p className="text-muted mt-0.5 flex items-center gap-1">
                    <Car size={13} />
                    {vehicle}
                  </p>
                )}
                <p className="mt-1 text-compact">{message || NOTES_TEXT.NO_MESSAGE}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {isAdding && <InquiryDialog lead={lead} onClose={() => setIsAdding(false)} />}
    </div>
  );
}
