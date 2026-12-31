import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { numberOf } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { useAddOfferMutation } from '../appraisals.api';
import { APPRAISAL_TEXT } from '../appraisals.constants';
import type { OfferDialogProps, OfferForm } from './appraisal-props.types';

/** A new amount for the customer; earlier offers stay in the history. */
export function OfferDialog({ appraisal, response, onClose }: OfferDialogProps) {
  const [form, setForm] = useState<OfferForm>({
    stage: appraisal.offers.length === 0 ? 'initial' : 'revised',
    amount: '',
    expires_on: '',
    response,
  });
  const [addOffer, { isLoading, error }] = useAddOfferMutation();
  const { optionsOf } = useLeadOptions();
  const change = (patch: Partial<OfferForm>) => setForm((current) => ({ ...current, ...patch }));
  const amount = numberOf(form.amount);

  return (
    <FormDialog
      title={APPRAISAL_TEXT.ADD_OFFER}
      submitLabel={APPRAISAL_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      isDisabled={amount === null}
      onSubmit={(event) => {
        event.preventDefault();
        if (amount === null) return;
        const body = { ...form, amount, expires_on: form.expires_on || null };
        void addOffer({ id: appraisal.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(APPRAISAL_TEXT.OFFER_SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={APPRAISAL_TEXT.STAGE}
          options={optionsOf('offer_stage', form.stage)}
          value={form.stage}
          onChange={(stage) => stage && change({ stage })}
        />
        <TextField
          label={APPRAISAL_TEXT.AMOUNT}
          inputMode="numeric"
          required
          value={form.amount}
          onChange={({ target }) => change({ amount: target.value })}
        />
        <TextField
          label={APPRAISAL_TEXT.EXPIRES}
          type="date"
          value={form.expires_on}
          onChange={({ target }) => change({ expires_on: target.value })}
        />
        <SelectField
          label={APPRAISAL_TEXT.RESPONSE}
          options={optionsOf('offer_response', form.response)}
          value={form.response}
          onChange={(response) => response && change({ response })}
        />
      </div>
    </FormDialog>
  );
}
