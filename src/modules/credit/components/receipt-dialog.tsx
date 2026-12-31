import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { useGetVehicleInterestsQuery } from '@/modules/vehicle-interest';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { numberOf } from '@/shared/utils/display-value';
import { formatAmount } from '@/shared/utils/format-currency';
import { localDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useAddReceiptMutation } from '../receipts.api';
import { PROOF_ACCEPT, RECEIPT_TEXT as TEXT, REF_MAX } from '../receipts.constants';
import type { ReceiptDialogProps, ReceiptForm } from '../receipts.types';
import { useReceiptProof } from '../use-receipt-proof';

const emptyForm = (): ReceiptForm => ({
  kind: 'deposit',
  amount: '',
  external_ref: '',
  paid_at: localDateTime(new Date()),
  status: 'verified',
  counts_as_down: true,
  vehicle_interest_id: '',
  original_receipt_id: '',
  note: '',
});

/** Records money the customer paid, or money paid back to them. */
export function ReceiptDialog({ application, receipts, onClose }: ReceiptDialogProps) {
  const { lead_id: leadId } = application;
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File>();
  const [addReceipt, { isLoading, error }] = useAddReceiptMutation();
  const { addProof, isBusy } = useReceiptProof();
  const { data: vehicles = [] } = useGetVehicleInterestsQuery(leadId);
  const { labelOf, optionsOf } = useLeadOptions();
  const change = (patch: Partial<ReceiptForm>) => setForm((current) => ({ ...current, ...patch }));

  const amount = numberOf(form.amount);
  const isRefund = form.kind === 'refund';
  const refundable = receipts.filter(
    ({ kind, status }) => kind !== 'refund' && status === 'verified',
  );
  const isMissing =
    !amount ||
    !form.external_ref.trim() ||
    !form.paid_at ||
    (isRefund && !form.original_receipt_id);

  const save = async () => {
    if (!amount || form.status === 'voided') return;
    const { data } = await addReceipt({
      lead_id: leadId,
      body: {
        external_ref: form.external_ref.trim(),
        source: 'manual',
        kind: form.kind,
        amount,
        status: form.status,
        counts_as_down: form.kind === 'down_payment' || (!isRefund && form.counts_as_down),
        vehicle_interest_id: isRefund ? null : form.vehicle_interest_id || null,
        original_receipt_id: isRefund ? form.original_receipt_id : null,
        paid_at: new Date(form.paid_at).toISOString(),
        allocation_note: form.note.trim() || null,
      },
    });
    if (!data) return;
    if (file && !(await addProof(data, file))) notify.error(TEXT.PROOF_FAILED);
    else notify.success(TEXT.SAVED);
    onClose();
  };

  return (
    <FormDialog
      title={TEXT.ADD}
      submitLabel={TEXT.SAVE}
      error={error}
      isBusy={isLoading || isBusy}
      isDisabled={isMissing}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.KIND}
          options={optionsOf('receipt_kind', form.kind)}
          value={form.kind}
          onChange={(kind) => kind && change({ kind })}
        />
        <TextField
          label={TEXT.AMOUNT}
          isRequired
          inputMode="decimal"
          value={form.amount}
          onChange={({ target }) => change({ amount: target.value })}
        />
        <TextField
          label={TEXT.REFERENCE}
          isRequired
          maxLength={REF_MAX}
          value={form.external_ref}
          onChange={({ target }) => change({ external_ref: target.value })}
        />
        <TextField
          label={TEXT.PAID_AT}
          isRequired
          type="datetime-local"
          value={form.paid_at}
          onChange={({ target }) => change({ paid_at: target.value })}
        />
        <SelectField
          label={TEXT.STATUS}
          options={optionsOf('receipt_status', form.status).filter(
            ({ value }) => value !== 'voided',
          )}
          value={form.status}
          onChange={(status) => status && change({ status })}
        />
        {isRefund ? (
          <SelectField
            label={TEXT.ORIGINAL}
            options={refundable.map((receipt) => ({
              value: receipt.id,
              label: `${labelOf('receipt_kind', receipt.kind)} ${formatAmount(receipt.amount)} · ${receipt.external_ref}`,
            }))}
            value={form.original_receipt_id}
            onChange={(id) => change({ original_receipt_id: id })}
          />
        ) : (
          <SelectField
            label={TEXT.VEHICLE}
            placeholder={TEXT.ANY_VEHICLE}
            options={vehicles.map(({ id, name }) => ({ value: id, label: name }))}
            value={form.vehicle_interest_id}
            onChange={(id) => change({ vehicle_interest_id: id })}
          />
        )}
        <TextField
          label={TEXT.NOTE}
          value={form.note}
          onChange={({ target }) => change({ note: target.value })}
        />
        <label className="flex flex-col gap-1.5 text-xs font-medium">
          {TEXT.PROOF}
          <input
            type="file"
            accept={PROOF_ACCEPT}
            onChange={({ target }) => setFile(target.files?.[0])}
            className="border-line h-10 rounded-xl border bg-white px-3 py-2 text-sm font-normal"
          />
        </label>
      </div>
      {form.kind === 'deposit' && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.counts_as_down}
            onChange={({ target }) => change({ counts_as_down: target.checked })}
            className="accent-primary size-4"
          />
          {TEXT.COUNTS}
        </label>
      )}
      <p className="text-muted text-xs">
        {isRefund && refundable.length === 0 ? TEXT.NO_ORIGINAL : TEXT.STATUS_HINT}
      </p>
    </FormDialog>
  );
}
