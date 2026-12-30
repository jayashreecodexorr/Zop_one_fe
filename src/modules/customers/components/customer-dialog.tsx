import { useState } from 'react';
import { useLeadOptions, useUpdateCustomerMutation } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { CUSTOMERS_TEXT as TEXT } from '../customers.constants';
import type { CustomerDialogProps, CustomerForm } from '../customers.types';
import { CUSTOMER_RULES } from '../customers.utils';

const NAME_MAX = 100;
const OPT_OUTS = [
  { key: 'email_opt_out', label: TEXT.EMAIL_OPT_OUT },
  { key: 'sms_opt_out', label: TEXT.SMS_OPT_OUT },
] as const;

/** The contact details, saved once for every lead of the customer. */
export function CustomerDialog({ customer, onClose }: CustomerDialogProps) {
  const { first_name: firstName, last_name: lastName, phone, mobile, email } = customer;
  const { field, submit } = useForm<CustomerForm>(
    { first_name: firstName, last_name: lastName, phone, mobile, email },
    CUSTOMER_RULES,
  );
  const [choices, setChoices] = useState({
    preferred_channel: customer.preferred_channel,
    language_code: customer.language_code,
    email_opt_out: customer.email_opt_out,
    sms_opt_out: customer.sms_opt_out,
  });
  const [update, { isLoading, error }] = useUpdateCustomerMutation();
  const { optionsOf } = useLeadOptions();

  return (
    <FormDialog
      title={TEXT.EDIT_TITLE}
      submitLabel={TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      onSubmit={submit(async (form) => {
        const body = {
          ...choices,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone.trim() || null,
          mobile: form.mobile.trim() || null,
          email: form.email.trim() || null,
          row_version: customer.row_version,
        };
        const { data } = await update({ id: customer.id, body });
        if (!data) return;
        notify.success(TEXT.SAVED);
        onClose();
      })}
      onClose={onClose}
    >
      <p className="text-muted text-xs">{TEXT.EDIT_HINT}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.FIRST_NAME}
          isRequired
          maxLength={NAME_MAX}
          {...field('first_name')}
        />
        <TextField label={TEXT.LAST_NAME} maxLength={NAME_MAX} {...field('last_name')} />
        <TextField label={TEXT.PHONE} type="tel" {...field('phone')} />
        <TextField label={TEXT.MOBILE} type="tel" {...field('mobile')} />
        <TextField label={TEXT.EMAIL} type="email" {...field('email')} />
        <SelectField
          label={TEXT.PREFERRED}
          placeholder={TEXT.NOT_KNOWN}
          options={optionsOf('preferred_channel', choices.preferred_channel)}
          value={choices.preferred_channel ?? ''}
          onChange={(channel) => setChoices({ ...choices, preferred_channel: channel || null })}
        />
        <SelectField
          label={TEXT.LANGUAGE}
          placeholder={TEXT.NOT_KNOWN}
          options={optionsOf('language', choices.language_code)}
          value={choices.language_code ?? ''}
          onChange={(language) => setChoices({ ...choices, language_code: language || null })}
        />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {OPT_OUTS.map(({ key, label }) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={choices[key]}
              onChange={({ target }) => setChoices({ ...choices, [key]: target.checked })}
              className="accent-primary size-4"
            />
            {label}
          </label>
        ))}
      </div>
    </FormDialog>
  );
}
