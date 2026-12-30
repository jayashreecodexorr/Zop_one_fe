import { CalendarPlus, Copy, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useGetMeQuery } from '@/modules/auth';
import { useLeadOptions } from '@/modules/leads';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { ProgressBar } from '@/shared/components/ui/progress-bar';
import { leadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatCurrency } from '@/shared/utils/format-currency';
import { notify } from '@/shared/utils/notify';
import { useSaveOutcomeMutation } from '../bdc-queue.api';
import { OUTCOMES, QUEUE_REASONS, QUEUE_TEXT } from '../bdc-queue.constants';
import type { CallOutcome, FocusCardProps } from '../bdc-queue.types';
import { smsFor } from '../bdc-queue.utils';

const DialerDialog = dynamic(() => import('@/modules/calls').then((file) => file.DialerDialog));
const LeadActionDialog = dynamic(() =>
  import('@/modules/opportunities').then((file) => file.LeadActionDialog),
);

const BOX = 'border-line rounded-lg border p-3';

/** One lead at a time: call, write or book, then save what happened and go on. */
export function FocusCard({ item, position, total, onPrevious, onNext }: FocusCardProps) {
  const { data: me } = useGetMeQuery();
  const { labelOf } = useLeadOptions();
  const [outcome, setOutcome] = useState<CallOutcome>();
  const [dialog, setDialog] = useState<'call' | 'book'>();
  const [saveOutcome, { isLoading }] = useSaveOutcomeMutation();
  const reason = QUEUE_REASONS[item.reason];
  const sms = smsFor(item, me?.name ?? '');

  return (
    <Card className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
      <div className="flex items-center gap-3 text-xs">
        <span className="font-semibold">
          {QUEUE_TEXT.LEAD} {position} {QUEUE_TEXT.OF} {total}
        </span>
        <span className="flex-1">
          <ProgressBar value={position} max={total} />
        </span>
        <Button size="sm" variant="ghost" onClick={onNext}>
          {QUEUE_TEXT.SKIP}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Avatar name={item.customer} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-heading flex items-center gap-2 font-bold">
            {item.customer} <Badge tone={reason.tone}>{reason.label}</Badge>
          </h2>
          <p className="text-muted flex flex-wrap gap-x-3 text-xs">
            <span>{item.phone}</span>
            <span>{item.email}</span>
            <span>{labelOf('lead_source', item.source_id)}</span>
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              {item.location}
            </span>
          </p>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className={BOX}>
          <p className="text-muted mb-1 text-xs">{QUEUE_TEXT.VEHICLE}</p>
          <p className="font-semibold">{item.vehicle?.name ?? '—'}</p>
          {item.vehicle?.stock_number && (
            <p className="text-muted text-xs">
              #{item.vehicle.stock_number}
              {item.vehicle.price !== null && ` · ${formatCurrency(item.vehicle.price)}`}
            </p>
          )}
        </div>
        <div className={BOX}>
          <p className="text-muted mb-1 text-xs">{QUEUE_TEXT.INQUIRY}</p>
          <p className="text-xs">{item.inquiry}</p>
        </div>
        <div className={BOX}>
          <p className="text-muted mb-1 text-xs">{QUEUE_TEXT.ASSIGNED}</p>
          <p className="font-semibold">{item.owner?.name ?? QUEUE_TEXT.UNASSIGNED}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setDialog('call')}>
          <Phone size={15} />
          {QUEUE_TEXT.CALL}
        </Button>
        <ButtonLink variant="outline" href={leadPath(item.lead_id)}>
          <MessageSquare size={15} />
          {QUEUE_TEXT.SMS}
        </ButtonLink>
        <ButtonLink variant="outline" href={`mailto:${item.email}`}>
          <Mail size={15} />
          {QUEUE_TEXT.EMAIL}
        </ButtonLink>
        <Button variant="outline" onClick={() => setDialog('book')}>
          <CalendarPlus size={15} />
          {QUEUE_TEXT.BOOK}
        </Button>
      </div>
      <div className="bg-page rounded-lg p-3 text-xs">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-semibold">{QUEUE_TEXT.TEMPLATE}</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              void navigator.clipboard.writeText(sms).then(() => notify.success(QUEUE_TEXT.COPIED))
            }
          >
            <Copy size={13} />
            {QUEUE_TEXT.COPY}
          </Button>
        </div>
        <p>{sms}</p>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold">{QUEUE_TEXT.OUTCOME}</p>
        <div className="flex flex-wrap gap-1.5">
          {OUTCOMES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={outcome === value}
              onClick={() => setOutcome(value)}
              className={cn(
                'border-line rounded-full border px-3 py-1 text-xs font-medium',
                outcome === value ? 'bg-primary border-primary text-white' : 'hover:bg-slate-50',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="border-line mt-auto flex justify-between border-t pt-3">
        <Button variant="outline" disabled={position <= 1} onClick={onPrevious}>
          {QUEUE_TEXT.PREVIOUS}
        </Button>
        <Button
          disabled={isLoading}
          onClick={() => {
            if (!outcome) {
              notify.error(QUEUE_TEXT.PICK_OUTCOME);
              return;
            }
            void saveOutcome({ lead_id: item.lead_id, outcome }).then(({ error }) => {
              if (error) return;
              notify.success(QUEUE_TEXT.SAVED);
              setOutcome(undefined);
              onNext();
            });
          }}
        >
          {QUEUE_TEXT.DONE} →
        </Button>
      </div>
      {dialog === 'call' && (
        <DialerDialog
          name={item.customer}
          number={item.phone}
          onClose={() => setDialog(undefined)}
        />
      )}
      {dialog === 'book' && (
        <LeadActionDialog
          target={{ kind: 'book', lead_id: item.lead_id }}
          onClose={() => setDialog(undefined)}
        />
      )}
    </Card>
  );
}
