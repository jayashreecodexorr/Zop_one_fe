import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { CheckboxList } from '@/shared/components/ui/checkbox-list';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useUpdateCreditApplicationMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { DecisionDialogProps, DecisionForm } from './credit-props.types';
import { numberOf } from '@/shared/utils/display-value';
import { decisionFormOf } from '../credit.utils';
import { LenderField } from './lender-field';

/** The lender's answer and the down payment it asks for. */
export function DecisionDialog({ application, status, onClose }: DecisionDialogProps) {
  const [form, setForm] = useState<DecisionForm>(() => decisionFormOf(application));
  const [update, { isLoading, error }] = useUpdateCreditApplicationMutation();
  const { optionsOf } = useLeadOptions();
  const conditions = optionsOf('credit_condition');
  const change = (patch: Partial<DecisionForm>) => setForm((current) => ({ ...current, ...patch }));
  const amountField = (
    key: 'approved_amount' | 'estimated_payment' | 'down_payment_required',
    label: string,
  ) => (
    <TextField
      label={label}
      inputMode="decimal"
      value={form[key]}
      onChange={({ target }) => change({ [key]: target.value })}
    />
  );

  return (
    <FormDialog
      title={CREDIT_TEXT.DECISION_TITLE}
      submitLabel={CREDIT_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          status,
          lender_id: form.lender_id || null,
          decision_date: form.decision_date || null,
          approved_amount: numberOf(form.approved_amount),
          interest_rate_pct: numberOf(form.interest_rate_pct),
          term_months: numberOf(form.term_months),
          estimated_payment: numberOf(form.estimated_payment),
          payment_frequency: form.payment_frequency || null,
          approval_expiry: form.approval_expiry || null,
          down_payment_required: numberOf(form.down_payment_required),
          conditions: form.conditions,
          decision_notes: form.decision_notes.trim() || null,
        };
        void update({ lead_id: application.lead_id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(CREDIT_TEXT.SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <LenderField
          value={form.lender_id}
          onChange={(lenderId) => change({ lender_id: lenderId })}
        />
        <TextField
          label={CREDIT_TEXT.DECISION_DATE}
          type="date"
          value={form.decision_date}
          onChange={({ target }) => change({ decision_date: target.value })}
        />
        {amountField('approved_amount', `${CREDIT_TEXT.APPROVED_AMOUNT} ($)`)}
        <TextField
          label={CREDIT_TEXT.RATE}
          maxLength={5}
          inputMode="decimal"
          value={form.interest_rate_pct}
          onChange={({ target }) => change({ interest_rate_pct: target.value })}
        />
        <TextField
          label={CREDIT_TEXT.TERM}
          maxLength={3}
          inputMode="numeric"
          value={form.term_months}
          onChange={({ target }) => change({ term_months: target.value })}
        />
        {amountField('estimated_payment', CREDIT_TEXT.ESTIMATED_PAYMENT)}
        <SelectField
          label={CREDIT_TEXT.FREQUENCY}
          placeholder={CREDIT_TEXT.NONE}
          options={optionsOf('installment_frequency', form.payment_frequency)}
          value={form.payment_frequency}
          onChange={(frequency) => change({ payment_frequency: frequency })}
        />
        <TextField
          label={CREDIT_TEXT.APPROVAL_EXPIRY}
          type="date"
          value={form.approval_expiry}
          onChange={({ target }) => change({ approval_expiry: target.value })}
        />
        {amountField('down_payment_required', CREDIT_TEXT.REQUIRED_AMOUNT)}
      </div>
      <CheckboxList
        label={CREDIT_TEXT.CONDITIONS}
        options={conditions}
        values={form.conditions}
        onChange={(values) =>
          change({
            conditions: conditions.flatMap(({ value }) => (values.includes(value) ? [value] : [])),
          })
        }
      />
      <TextField
        label={CREDIT_TEXT.DECISION_NOTES}
        value={form.decision_notes}
        onChange={({ target }) => change({ decision_notes: target.value })}
      />
    </FormDialog>
  );
}
