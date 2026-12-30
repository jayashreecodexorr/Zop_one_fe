import { UserRoundCheck } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { FormField, FormInput, FormSelect } from './form-field';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { CustomerSectionProps } from './lead-create.types';
import { MoreDetails } from './more-details';
import { SectionCard } from './section-card';

const OPT_OUTS = [
  { key: 'email_opt_out', label: CREATE_LEAD_TEXT.EMAIL_OPT_OUT },
  { key: 'sms_opt_out', label: CREATE_LEAD_TEXT.SMS_OPT_OUT },
] as const;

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
  isLocked,
}: CustomerSectionProps) {
  const { optionsOf } = useLeadOptions();
  const isReadOnly = isLocked || customer !== null;

  return (
    <SectionCard number={1} title={CREATE_LEAD_TEXT.CUSTOMER}>
      <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
        <FormInput
          label={CREATE_LEAD_TEXT.FIRST_NAME}
          isRequired
          readOnly={isReadOnly}
          {...field('first_name')}
        />
        <FormInput
          label={CREATE_LEAD_TEXT.LAST_NAME}
          readOnly={isReadOnly}
          {...field('last_name')}
        />
        <FormInput
          label={CREATE_LEAD_TEXT.PHONE}
          type="tel"
          prefix={CREATE_LEAD_TEXT.PHONE_PREFIX}
          placeholder={CREATE_LEAD_TEXT.PHONE_PLACEHOLDER}
          readOnly={isReadOnly}
          {...field('phone')}
        />
        <FormInput
          label={CREATE_LEAD_TEXT.MOBILE}
          type="tel"
          prefix={CREATE_LEAD_TEXT.PHONE_PREFIX}
          placeholder={CREATE_LEAD_TEXT.PHONE_PLACEHOLDER}
          readOnly={isReadOnly}
          {...field('mobile')}
        />
        <FormInput
          label={CREATE_LEAD_TEXT.EMAIL}
          type="email"
          placeholder={CREATE_LEAD_TEXT.EMAIL_PLACEHOLDER}
          readOnly={isReadOnly}
          {...field('email')}
        />
      </div>
      {!isLocked && (
        <MoreDetails>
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
          <FormField label={CREATE_LEAD_TEXT.OPT_OUT} className="sm:col-span-2">
            <span className="flex min-h-8 flex-wrap items-center gap-x-6 gap-y-1">
              {OPT_OUTS.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={values[key] === 'yes'}
                    onChange={({ target }) => onChange({ [key]: target.checked ? 'yes' : '' })}
                    className="size-4"
                  />
                  {label}
                </label>
              ))}
            </span>
          </FormField>
        </MoreDetails>
      )}
      {isLocked && <p className="text-muted text-xs">{CREATE_LEAD_TEXT.LOCKED}</p>}
      {customer && (
        <div
          role="status"
          className="bg-tint flex flex-wrap items-center gap-3 rounded-lg px-4 py-2.5"
        >
          <UserRoundCheck size={20} className="text-primary shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-slate-600">{CREATE_LEAD_TEXT.LINKED}</span>
            <span className="block font-semibold">{customer.name}</span>
            <span className="text-muted block text-xs">
              {[customer.values.phone || customer.values.mobile, customer.values.email]
                .filter(Boolean)
                .join(' • ')}
            </span>
          </span>
          <Button size="sm" variant="outline" onClick={onUnlink}>
            {CREATE_LEAD_TEXT.CHANGE}
          </Button>
        </div>
      )}
    </SectionCard>
  );
}
