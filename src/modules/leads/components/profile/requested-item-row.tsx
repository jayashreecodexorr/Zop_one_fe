import { Check } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { TypingDots } from '@/shared/components/ui/typing-dots';
import { cn } from '@/shared/utils/cn';
import { dayOrDash } from '@/shared/utils/display-value';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { FULFILLED_ITEMS, ITEM_TONES, PROFILE_TEXT } from '../../lead-profile.constants';
import type { RequestedItemRowProps } from '../../lead-profile.types';

const ItemDialog = dynamic(() => import('./item-dialog').then((file) => file.ItemDialog));

/** One document: Request asks for it, and a click on its status changes it. */
export function RequestedItemRow({
  lead,
  item,
  isAsking,
  isDisabled,
  onRequest,
  onReceived,
}: RequestedItemRowProps) {
  const [isChanging, setIsChanging] = useState(false);
  const { labelOf } = useLeadOptions();
  const { id, label, status, due_on: dueOn, reason } = item;
  const isFulfilled = FULFILLED_ITEMS.includes(status);
  const isDone = isFulfilled || status === 'waived';
  const details = [dueOn && !isDone && `${PROFILE_TEXT.DUE} ${dayOrDash(dueOn)}`, reason]
    .filter(Boolean)
    .join(' · ');
  const badge = status !== 'missing' && (
    <Badge tone={ITEM_TONES[status]}>{labelOf('requested_item_status', status)}</Badge>
  );

  return (
    <li className="flex min-h-6 items-center gap-2">
      <span
        className={cn(
          'flex size-4 shrink-0 items-center justify-center rounded-full',
          isFulfilled ? 'bg-success text-white' : 'border border-slate-300',
        )}
      >
        {isFulfilled && <Check size={11} strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        {label}
        {details && <span className="text-muted block text-caption">{details}</span>}
      </span>
      {isAsking ? (
        <span className="bg-tint text-primary flex h-5.5 items-center rounded-md px-3">
          <TypingDots label={PROFILE_TEXT.REQUESTING} />
        </span>
      ) : (
        <>
          {id ? (
            <button
              type="button"
              title={PROFILE_TEXT.ITEM_CHANGE}
              aria-label={`${PROFILE_TEXT.ITEM_CHANGE}: ${label}`}
              onClick={() => setIsChanging(true)}
              className="hover:opacity-80"
            >
              {badge}
            </button>
          ) : (
            badge
          )}
          {status === 'requested' && (
            <button
              type="button"
              disabled={isDisabled}
              onClick={onReceived}
              title={PROFILE_TEXT.MARK_RECEIVED}
              aria-label={`${PROFILE_TEXT.MARK_RECEIVED}: ${label}`}
              className="text-success hover:bg-success-soft rounded-md px-1.5 py-0.5 font-medium"
            >
              {PROFILE_TEXT.RECEIVED}
            </button>
          )}
          {status === 'missing' && (
            <button
              type="button"
              disabled={isDisabled}
              onClick={onRequest}
              className="bg-tint text-primary rounded-md px-2 py-0.5 font-medium hover:opacity-80"
            >
              {PROFILE_TEXT.REQUEST}
            </button>
          )}
        </>
      )}
      {isChanging && id && (
        <ItemDialog lead={lead} item={{ ...item, id }} onClose={() => setIsChanging(false)} />
      )}
    </li>
  );
}
