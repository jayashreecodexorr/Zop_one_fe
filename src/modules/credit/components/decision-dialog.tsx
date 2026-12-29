import { useState } from 'react';
import { CheckboxList } from '@/shared/components/ui/checkbox-list';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useUpdateCreditApplicationMutation } from '../credit.api';
import { CONDITION_OPTIONS, CREDIT_TEXT } from '../credit.constants';
import type { DecisionDialogProps, DecisionForm } from './credit-props.types';
import { numberOf } from '@/shared/utils/display-value';
import { decisionFormOf } from '../credit.utils';
import { LenderField } from './lender-field';

/** The lender's answer and the down payment it asks for. */
export function DecisionDialog({ application, status, onClose }: DecisionDialogProps) {
  const [form, setForm] = useState<DecisionForm>(() => decisionFormOf(application));
  const [update, { isLoading, error }] = useUpdateCreditApplicationMutation();
  const change = (patch: Partial<DecisionForm>) => setForm((current) => ({ ...current, ...patch }));
  const amountField = (key: 'approved_amount' | 'down_payment_required', label: string) => (
    <TextField
      label={label}
      inputMode="numeric"
      value={form[key]}
      onChange={({ target }) => change({ [key]: target.value })}
    />
  );

  return (
    <FormDialog
      title={CREDIT_TEXT.DECISION_TITLE}
      submitLabel={CREDIT_TEXT.SAVE}
      error={error}
      isDisabled={isLoading}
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
        {amountField('down_payment_required', CREDIT_TEXT.REQUIRED_AMOUNT)}
      </div>
      <CheckboxList
        label={CREDIT_TEXT.CONDITIONS}
        options={CONDITION_OPTIONS}
        values={form.conditions}
        onChange={(values) =>
          change({
            conditions: CONDITION_OPTIONS.flatMap(({ value }) =>
              values.includes(value) ? [value] : [],
            ),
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
