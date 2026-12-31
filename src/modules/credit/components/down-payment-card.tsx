import { Banknote, CircleCheck, Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { CREDIT_TEXT, DOWN_PAYMENT_STATUSES } from '../credit.constants';
import { useGetReceiptFilesQuery, useGetReceiptsQuery } from '../receipts.api';
import { RECEIPT_TEXT } from '../receipts.constants';
import type { CreditSectionProps } from './credit-props.types';
import { ReceiptDialog } from './receipt-dialog';
import { ReceiptRow } from './receipt-row';
import { amountOrDash } from '@/shared/utils/display-value';
import { InfoBlock } from '@/shared/components/ui/info-block';

/** Required comes from the lender; received and outstanding come from the receipts. */
export function DownPaymentCard({ application }: CreditSectionProps) {
  const { lead_id: leadId, can_see_details: canChange } = application;
  const [isAdding, setIsAdding] = useState(false);
  const { data, error } = useGetReceiptsQuery(leadId);
  const { data: files } = useGetReceiptFilesQuery(leadId, { skip: !canChange });
  const receipts = data?.items ?? [];
  const status = DOWN_PAYMENT_STATUSES[application.down_payment_status];
  const rows = [
    { label: CREDIT_TEXT.REQUIRED, value: application.down_payment_required },
    { label: CREDIT_TEXT.RECEIVED, value: application.down_payment_received },
    { label: CREDIT_TEXT.OUTSTANDING, value: application.down_payment_outstanding },
  ];

  return (
    <InfoBlock
      icon={Banknote}
      title={CREDIT_TEXT.DOWN_PAYMENT}
      action={
        <Badge
          tone={status.tone}
          {...(application.down_payment_status === 'complete' && { icon: CircleCheck })}
        >
          {status.label}
        </Badge>
      }
    >
      <dl className="divide-line grid grid-cols-3 divide-x">
        {rows.map(({ label, value }) => (
          <div key={label} className="px-3 first:pl-0">
            <dt className="text-muted text-xs">{label}</dt>
            <dd className="mt-0.5 text-sm">{amountOrDash(value)}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">
          {RECEIPT_TEXT.TITLE} ({receipts.length})
        </h4>
        {canChange && (
          <Button variant="outline" size="sm" onClick={() => setIsAdding(true)}>
            <Plus size={14} />
            {RECEIPT_TEXT.ADD}
          </Button>
        )}
      </div>
      {receipts.length === 0 ? (
        <p className="text-muted text-xs">{error?.message ?? RECEIPT_TEXT.NONE}</p>
      ) : (
        <ul className="divide-line flex flex-col divide-y">
          {receipts.map((receipt) => (
            <ReceiptRow
              key={receipt.id}
              receipt={receipt}
              proof={files?.find(({ id }) => id === receipt.proof_id)}
              canChange={canChange}
            />
          ))}
        </ul>
      )}
      {isAdding && (
        <ReceiptDialog
          application={application}
          receipts={receipts}
          onClose={() => setIsAdding(false)}
        />
      )}
    </InfoBlock>
  );
}
