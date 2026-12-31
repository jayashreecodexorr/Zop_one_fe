import { UserRoundCheck } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { FormInput, FormRow, FormSelect } from './form-field';
import { FormSection } from './form-section';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { CustomerSectionProps } from './lead-create.types';
import { PossibleMatch } from './possible-match';

const OPT_OUTS = [
  { key: 'email_opt_out', label: CREATE_LEAD_TEXT.EMAIL_OPT_OUT },
  { key: 'sms_opt_out', label: CREATE_LEAD_TEXT.SMS_OPT_OUT },
] as const;

const PHONE = {
  type: 'tel',
  prefix: CREATE_LEAD_TEXT.PHONE_PREFIX,
  placeholder: CREATE_LEAD_TEXT.PHONE_PLACEHOLDER,
} as const;

/**
 * Name, phone and email of the customer. On save the backend adds the lead to a saved customer with
 * the same phone or email, so one person is never stored twice.
 */
export function CustomerSection({
  values,
  field,
  onChange,
  customer,
  onUnlink,
  isNew,
  isLocked,
}: CustomerSectionProps) {
  const { optionsOf } = useLeadOptions();
  const readOnly = isLocked || customer !== null;

  return (
    <FormSection
      title={CREATE_LEAD_TEXT.CUSTOMER}
      meta={
        isNew && !customer ? (
          <PossibleMatch phone={values.phone || values.mobile} email={values.email} />
        ) : undefined
      }
    >
      <FormInput
        label={CREATE_LEAD_TEXT.FIRST_NAME}
        isRequired
        readOnly={readOnly}
        {...field('first_name')}
      />
      <FormInput label={CREATE_LEAD_TEXT.LAST_NAME} readOnly={readOnly} {...field('last_name')} />
      <FormInput
        label={CREATE_LEAD_TEXT.PHONE}
        readOnly={readOnly}
        {...PHONE}
        {...field('phone')}
      />
      <FormInput
        label={CREATE_LEAD_TEXT.MOBILE}
        readOnly={readOnly}
        {...PHONE}
        {...field('mobile')}
      />
      <FormInput
        label={CREATE_LEAD_TEXT.EMAIL}
        type="email"
        placeholder={CREATE_LEAD_TEXT.EMAIL_PLACEHOLDER}
        readOnly={readOnly}
        {...field('email')}
      />
      {!isLocked && (
        <>
          <FormSelect
            label={CREATE_LEAD_TEXT.PREFERRED}
            placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
            options={optionsOf('preferred_channel', values.preferred_channel)}
            value={values.preferred_channel}
            onChange={(channel) => onChange({ preferred_channel: channel })}
          />
          <FormSelect
            label={CREATE_LEAD_TEXT.LANGUAGE}
            placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
            options={optionsOf('language', values.language_code)}
            value={values.language_code}
            onChange={(language) => onChange({ language_code: language })}
          />
          <FormRow label={CREATE_LEAD_TEXT.OPT_OUT}>
            <span className="flex min-h-9 flex-wrap items-center gap-2">
              {OPT_OUTS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={values[key] === 'yes'}
                    onChange={({ target }) => onChange({ [key]: target.checked ? 'yes' : '' })}
                    className="accent-primary size-3.5"
                  />
                  {label}
                </label>
              ))}
            </span>
          </FormRow>
        </>
      )}
      {isLocked && <p className="text-muted text-xs">{CREATE_LEAD_TEXT.LOCKED}</p>}
      {customer && (
        <div
          role="status"
          className="bg-tint flex flex-wrap items-center gap-3 rounded-lg px-4 py-2.5 lg:col-span-2"
        >
          <UserRoundCheck size={20} className="text-primary shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-slate-600">{CREATE_LEAD_TEXT.LINKED}</span>
            <span className="block font-semibold">{customer.name}</span>
          </span>
          <Button size="sm" variant="outline" onClick={onUnlink}>
            {CREATE_LEAD_TEXT.CHANGE}
          </Button>
        </div>
      )}
    </FormSection>
  );
}
