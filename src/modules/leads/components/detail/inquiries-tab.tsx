import { Car } from 'lucide-react';
import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { CHANNEL_LABELS } from '@/shared/constants/channels.constants';
import { formatDateTime } from '@/shared/utils/format-date';
import { useGetLeadInquiriesQuery } from '../../lead-notes.api';
import { LEAD_SOURCES } from '../../leads.constants';
import { NOTES_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';

/** Every time the customer asked, newest first: where from, the vehicle and what they wrote. */
export function InquiriesTab({ lead }: LeadSectionProps) {
  const { data: inquiries } = useGetLeadInquiriesQuery(lead.id);

  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-2">
      <h2 className="text-subheading font-bold">
        {NOTES_TEXT.INQUIRIES} ({inquiries?.length ?? lead.inquiries_count})
      </h2>
      {!inquiries && <Skeleton className="h-20" />}
      {inquiries?.length === 0 && (
        <p className="text-muted py-6 text-center text-xs">{NOTES_TEXT.NO_INQUIRIES}</p>
      )}
      <ul className="flex flex-col gap-2">
        {inquiries?.map(({ id, source, channel, vehicle, message, received_at: receivedAt }) => (
          <li key={id} className="border-line flex gap-2.5 rounded-md border bg-white px-3 py-2">
            <span className="bg-page flex size-8 shrink-0 items-center justify-center rounded-md">
              <ChannelIcon channel={channel} size={16} />
            </span>
            <div className="min-w-0 flex-1 text-xs">
              <p className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="font-medium">
                  {LEAD_SOURCES[source]} • {CHANNEL_LABELS[channel]}
                </span>
                <span className="text-muted">{formatDateTime(receivedAt)}</span>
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
        ))}
      </ul>
    </div>
  );
}
