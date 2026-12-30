import { Paperclip } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Badge } from '@/shared/components/ui/badge';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { formatAmount } from '@/shared/utils/format-currency';
import { formatDay } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateReceiptMutation } from '../receipts.api';
import { PROOF_ACCEPT, RECEIPT_STATUS_TONES, RECEIPT_TEXT as TEXT } from '../receipts.constants';
import type { ReceiptAction, ReceiptRowProps, ReceiptStatus } from '../receipts.types';
import { useReceiptProof } from '../use-receipt-proof';

/** One payment or refund, with its proof; a pending one can be verified, and any one voided. */
export function ReceiptRow({ receipt, proof, canChange }: ReceiptRowProps) {
  const { labelOf } = useLeadOptions();
  const [update, { isLoading, error }] = useUpdateReceiptMutation();
  const { addProof } = useReceiptProof();
  const [isVoiding, setIsVoiding] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { id, lead_id: leadId, kind, status } = receipt;
  const actions: ReceiptAction[] = [
    ...(status === 'pending' ? (['Verify'] as const) : []),
    ...(proof ? [] : (['Add proof'] as const)),
    'Void',
  ];

  const changeStatus = (next: ReceiptStatus) =>
    update({ id, lead_id: leadId, body: { status: next, row_version: receipt.row_version } }).then(
      ({ data, error: failed }) => {
        // The dialog shows its own error
        if (!data) return next === 'voided' ? undefined : notify.error(failed?.message);
        setIsVoiding(false);
        notify.success(TEXT.SAVED);
      },
    );

  return (
    <li className="flex items-center gap-2 py-1.5 text-sm">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <span className="truncate">{labelOf('receipt_kind', kind)}</span>
          <Badge tone={RECEIPT_STATUS_TONES[status]}>{labelOf('receipt_status', status)}</Badge>
        </p>
        <p className="text-muted truncate text-xs">
          {formatDay(receipt.paid_at)} · {receipt.external_ref}
          {kind === 'deposit' && !receipt.counts_as_down && ` · ${TEXT.NOT_COUNTED}`}
        </p>
      </div>
      {proof?.url && (
        <a
          href={proof.url}
          target="_blank"
          rel="noreferrer"
          aria-label={TEXT.OPEN_PROOF}
          title={TEXT.OPEN_PROOF}
        >
          <Paperclip size={15} />
        </a>
      )}
      <span className="font-semibold">
        {kind === 'refund' && '−'}
        {formatAmount(receipt.amount)}
      </span>
      {canChange && status !== 'voided' && (
        <ActionMenu
          label={TEXT.MENU}
          actions={actions}
          onSelect={(action) => {
            if (action === 'Verify') void changeStatus('verified');
            else if (action === 'Void') setIsVoiding(true);
            else fileRef.current?.click();
          }}
        />
      )}
      <input
        ref={fileRef}
        type="file"
        hidden
        accept={PROOF_ACCEPT}
        onChange={({ target }) => {
          const file = target.files?.[0];
          if (file) {
            void addProof(receipt, file).then((isSaved) =>
              isSaved ? notify.success(TEXT.PROOF_SAVED) : notify.error(TEXT.PROOF_FAILED),
            );
          }
          target.value = '';
        }}
      />
      {isVoiding && (
        <ConfirmDialog
          title={TEXT.VOID_TITLE}
          confirmLabel={TEXT.VOID}
          isDanger
          isLoading={isLoading}
          error={error?.message}
          onConfirm={() => void changeStatus('voided')}
          onClose={() => setIsVoiding(false)}
        >
          {TEXT.VOID_HINT}
        </ConfirmDialog>
      )}
    </li>
  );
}
