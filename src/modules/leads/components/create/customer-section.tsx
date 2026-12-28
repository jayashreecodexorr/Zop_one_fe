import { UserRoundCheck } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { FormInput } from './form-field';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { CustomerSectionProps } from './lead-create.types';
import { SectionCard } from './section-card';

/**
 * Name, phone and email of the customer. On save the backend adds the lead to a saved customer with
 * the same phone or email, so one person is never stored twice.
 */
export function CustomerSection({ field, customer, onUnlink, isLocked }: CustomerSectionProps) {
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
          label={CREATE_LEAD_TEXT.EMAIL}
          type="email"
          placeholder={CREATE_LEAD_TEXT.EMAIL_PLACEHOLDER}
          readOnly={isReadOnly}
          {...field('email')}
        />
      </div>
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
              {[customer.phone, customer.email].filter(Boolean).join(' • ')}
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
