'use client';

import { ArrowLeft, Car, Download, Save, Send } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Page } from '@/shared/components/ui/page';
import { SplitSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useGetQuoteQuery, useSaveQuoteMutation, useSendQuoteMutation } from '../quote.api';
import { CHANNEL_OPTIONS, QUOTE_TEXT } from '../quote.constants';
import type { QuoteChannel, QuoteInput, QuotePageProps } from '../quote.types';
import { calculateQuote } from '../quote.utils';
import { QuoteForm } from './quote-form';
import { QuotePreview } from './quote-preview';

/** Price, trade-in and finance on the left; the customer's message on the right, ready to send. */
export function QuotePage({ leadId }: QuotePageProps) {
  const { data: quote } = useGetQuoteQuery(leadId);
  const [edits, setEdits] = useState<Partial<QuoteInput>>({});
  const [channel, setChannel] = useState<QuoteChannel>('sms');
  const [save, saving] = useSaveQuoteMutation();
  const [send, sending] = useSendQuoteMutation();

  if (!quote) return <SplitSkeleton className="p-2 lg:grid-cols-[3fr_2fr]" />;
  const input = { ...quote.input, ...edits };
  const totals = calculateQuote(input);
  const channelName = CHANNEL_OPTIONS.find(({ value }) => value === channel)?.label;

  return (
    <Page
      title={quote.customer.name}
      subtitle={
        quote.sent_at ? `${QUOTE_TEXT.LAST_SENT} ${formatDateTime(quote.sent_at)}` : undefined
      }
      action={
        <ButtonLink href={leadPath(leadId)} variant="ghost" size="sm">
          <ArrowLeft size={15} />
          {QUOTE_TEXT.BACK}
        </ButtonLink>
      }
    >
      <div className="grid gap-2 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col gap-2">
          <Card title={QUOTE_TEXT.VEHICLE} icon={Car}>
            {quote.vehicle ? (
              <div className="flex items-center gap-3">
                <Image
                  src={quote.vehicle.image_url}
                  alt=""
                  width={96}
                  height={60}
                  className="rounded-md"
                />
                <span>
                  <span className="block font-semibold">{quote.vehicle.name}</span>
                  <span className="text-muted text-xs">
                    {QUOTE_TEXT.STOCK} {quote.vehicle.stock_number}
                  </span>
                </span>
              </div>
            ) : (
              <p className="text-muted">{QUOTE_TEXT.NO_VEHICLE}</p>
            )}
          </Card>
          <QuoteForm input={input} onChange={(patch) => setEdits({ ...edits, ...patch })} />
        </div>
        <Card title={QUOTE_TEXT.PREVIEW} className="self-start lg:sticky lg:top-3">
          <QuotePreview quote={quote} input={input} totals={totals} />
          <p className="mt-4 mb-1.5 text-xs font-medium">{QUOTE_TEXT.SEND_BY}</p>
          <Tabs
            label={QUOTE_TEXT.SEND_BY}
            items={CHANNEL_OPTIONS}
            value={channel}
            onChange={setChannel}
            variant="chips"
          />
          <div className="mt-4 flex flex-wrap gap-2 print:hidden">
            <Button
              variant="outline"
              size="sm"
              disabled={saving.isLoading}
              onClick={() =>
                void save({ lead_id: leadId, input }).then(
                  ({ data }) => data && notify.success(QUOTE_TEXT.SAVED),
                )
              }
            >
              <Save size={14} />
              {QUOTE_TEXT.SAVE}
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Download size={14} />
              {QUOTE_TEXT.PDF}
            </Button>
            <Button
              size="sm"
              className="ml-auto"
              disabled={sending.isLoading}
              onClick={() =>
                void send({ lead_id: leadId, channel, input }).then(
                  ({ data }) => data && notify.success(`${QUOTE_TEXT.SENT} ${channelName}`),
                )
              }
            >
              <Send size={14} />
              {QUOTE_TEXT.SEND}
            </Button>
          </div>
        </Card>
      </div>
    </Page>
  );
}
