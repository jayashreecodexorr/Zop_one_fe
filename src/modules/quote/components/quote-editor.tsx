import { Download, Plus, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { FormError } from '@/shared/components/ui/form';
import { quotePath } from '@/shared/constants/routes.constants';
import { busyTextOf } from '@/shared/utils/busy-text';
import { notify } from '@/shared/utils/notify';
import { useReviseQuoteMutation, useUpdateQuoteMutation } from '../quote.api';
import { QUOTE_TEXT as TEXT } from '../quote.constants';
import type { QuoteEditorProps, QuoteForm } from '../quote.types';
import { quoteBodyOf, quoteFormOf } from '../quote.utils';
import { FinanceSection } from './finance-section';
import { LinesSection } from './lines-section';
import { PriceSection } from './price-section';
import { QuotePreview } from './quote-preview';
import { QuoteStatus } from './quote-status';
import { TradeSection } from './trade-section';

/** One version: a draft is changed on the left, the customer's copy with its totals on the right. */
export function QuoteEditor({ lead, leadId, vehicle, version }: QuoteEditorProps) {
  const router = useRouter();
  const canChange = useCan('leads.update');
  const [edits, setEdits] = useState<QuoteForm>();
  const [update, { isLoading, error }] = useUpdateQuoteMutation();
  const [revise, revising] = useReviseQuoteMutation();
  const form = edits ?? quoteFormOf(version);
  const body = quoteBodyOf(form);
  const isDraft = version.status === 'draft';
  const isLatest = version.latest_version_id === version.id;
  const change = (patch: Partial<QuoteForm>) => setEdits({ ...form, ...patch });

  const save = async () => {
    if (!body) return;
    const { data } = await update({
      id: version.id,
      body: { ...body, row_version: version.row_version },
    });
    if (!data) return;
    setEdits(undefined);
    notify.success(TEXT.SAVED);
  };

  const addVersion = async () => {
    const { data, error: failed } = await revise(version.worksheet_id);
    if (!data) return notify.error(failed?.message);
    notify.success(TEXT.VERSION_ADDED);
    router.replace(quotePath(leadId, vehicle.id));
  };

  const saved = { leadId, version, isDirty: edits !== undefined };
  const lockedText = version.deal_id ? TEXT.HAS_DEAL : isLatest ? TEXT.LOCKED : TEXT.OLD_VERSION;

  return (
    <div className="grid gap-2 lg:grid-cols-[3fr_2fr] print:block">
      <fieldset
        disabled={!isDraft || !canChange || isLoading}
        className="flex min-w-0 flex-col gap-2 print:hidden"
      >
        {!isDraft && <p className="text-muted text-sm">{lockedText}</p>}
        <PriceSection form={form} onChange={change} />
        <LinesSection form={form} onChange={change} />
        <TradeSection {...saved} form={form} onChange={change} />
        {form.purchase_type === 'finance' && (
          <FinanceSection {...saved} form={form} onChange={change} />
        )}
      </fieldset>
      <Card title={TEXT.PREVIEW} className="self-start lg:sticky lg:top-3">
        <QuotePreview lead={lead} vehicle={vehicle} version={version} />
        <div className="mt-4 flex flex-col gap-3 print:hidden">
          {edits && <p className="text-warning text-xs">{body ? TEXT.DIRTY : TEXT.INCOMPLETE}</p>}
          <FormError message={error?.message} />
          <div className="flex flex-wrap gap-2">
            {isDraft && canChange && (
              <Button size="sm" disabled={!edits || !body || isLoading} onClick={() => void save()}>
                <Save size={14} />
                {isLoading ? busyTextOf(TEXT.SAVE) : TEXT.SAVE}
              </Button>
            )}
            {!isDraft && isLatest && !version.deal_id && canChange && (
              <Button size="sm" disabled={revising.isLoading} onClick={() => void addVersion()}>
                <Plus size={14} />
                {TEXT.NEW_VERSION}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              disabled={edits !== undefined}
              onClick={() => window.print()}
            >
              <Download size={14} />
              {TEXT.PDF}
            </Button>
          </div>
          <QuoteStatus version={version} isDirty={edits !== undefined || isLoading} />
        </div>
      </Card>
    </div>
  );
}
