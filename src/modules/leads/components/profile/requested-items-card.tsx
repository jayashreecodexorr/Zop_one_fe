import { FileText } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/shared/components/ui/card';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { FULFILLED_ITEMS, PROFILE_TEXT } from '../../lead-profile.constants';
import type { LeadCardProps, RequestedItemDto, RequestedItemKey } from '../../lead-profile.types';
import { RequestedItemRow } from './requested-item-row';

/** The dots stay at least this long, so a quick answer does not make them flash. */
const MIN_DOTS_MS = 1200;

/** Documents the deal needs; a missing one is asked for with Request. */
export function RequestedItemsCard({ lead }: LeadCardProps) {
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  const [asking, setAsking] = useState<RequestedItemKey>();
  const items = lead.requested_items;
  // A waived document is not needed any more
  const needed = items.filter(({ status }) => status !== 'waived');
  const received = needed.filter(({ status }) => FULFILLED_ITEMS.includes(status)).length;

  const setItem = (key: RequestedItemKey, status: RequestedItemDto['status']) =>
    updateLead({ id: lead.id, body: { requested_items: [{ document_type: key, status }] } });

  const request = async (key: RequestedItemKey) => {
    setAsking(key);
    const [{ data, error }] = await Promise.all([
      setItem(key, 'requested'),
      new Promise((resolve) => setTimeout(resolve, MIN_DOTS_MS)),
    ]);
    setAsking(undefined);
    if (error) notify.error(error.message);
    else if (data.email_sent) notify.success(PROFILE_TEXT.REQUEST_SENT);
    else notify.warning(PROFILE_TEXT.REQUEST_NOT_EMAILED);
  };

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
        <span className="text-xs font-semibold">
          {received} / {needed.length}
        </span>
      }
    >
      <ul className="flex flex-col gap-1.5 text-xs">
        {items.map((item) => (
          <RequestedItemRow
            key={item.document_type}
            lead={lead}
            item={item}
            isAsking={asking === item.document_type}
            isDisabled={isLoading || asking !== undefined}
            onRequest={() => void request(item.document_type)}
            onReceived={() => markReceived(item.document_type)}
          />
        ))}
      </ul>
    </Card>
  );
}
