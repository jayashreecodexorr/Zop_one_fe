import { Check, FileText } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { PROFILE_TEXT, REQUESTED_ITEMS, REQUESTED_STATUSES } from '../../lead-profile.constants';
import type {
  LeadCardProps,
  RequestedItemKey,
  RequestedItemStatus,
} from '../../lead-profile.types';

/** Documents the deal needs; a missing one is asked for with Request. */
export function RequestedItemsCard({ lead }: LeadCardProps) {
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  const items = lead.requested_items;
  const received = items.filter(({ status }) => status === 'received').length;

  const setItem = (key: RequestedItemKey, status: RequestedItemStatus) =>
    updateLead({ id: lead.id, body: { requested_items: [{ document_type: key, status }] } });

  const request = (key: RequestedItemKey) =>
    void setItem(key, 'requested').then(({ data }) => {
      if (data?.email_sent) notify.success(PROFILE_TEXT.REQUEST_SENT);
      else if (data) notify.warning(PROFILE_TEXT.REQUEST_NOT_EMAILED);
    });

  /** The customer sent it, by chat, email or in person; the log keeps who marked it. */
  const markReceived = (key: RequestedItemKey) =>
    void setItem(key, 'received').then(
      ({ data }) => data && notify.success(PROFILE_TEXT.MARKED_RECEIVED),
    );

  return (
    <Card
      padding="sm"
      title={PROFILE_TEXT.REQUESTED_ITEMS}
      icon={FileText}
      action={
        <span className="text-muted text-xs font-semibold">
          {received} / {items.length}
        </span>
      }
    >
      <ul className="flex flex-col gap-1.5 text-xs">
        {items.map(({ document_type: key, status }) => (
          <li key={key} className="flex min-h-6 items-center gap-2">
            <span
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded-full',
                status === 'received' ? 'bg-success text-white' : 'border border-slate-300',
              )}
            >
              {status === 'received' && <Check size={11} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">{REQUESTED_ITEMS[key]}</span>
            {status === 'requested' && (
              <>
                <Badge tone="warning">{REQUESTED_STATUSES.requested}</Badge>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => markReceived(key)}
                  title={PROFILE_TEXT.MARK_RECEIVED}
                  aria-label={`${PROFILE_TEXT.MARK_RECEIVED}: ${REQUESTED_ITEMS[key]}`}
                  className="text-success hover:bg-success-soft rounded-md px-1.5 py-0.5 font-medium"
                >
                  {PROFILE_TEXT.RECEIVED}
                </button>
              </>
            )}
            {status === 'missing' && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => request(key)}
                className="bg-tint text-primary rounded-md px-2 py-0.5 font-medium hover:opacity-80"
              >
                {REQUESTED_STATUSES.missing}
              </button>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
