import { Banknote, CircleCheck } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { CREDIT_TEXT, DOWN_PAYMENT_STATUSES } from '../credit.constants';
import type { CreditSectionProps } from './credit-props.types';
import { moneyOrDash } from '@/shared/utils/display-value';
import { InfoBlock } from '@/shared/components/ui/info-block';

/** Required comes from the lender; received and outstanding come from the receipts. */
export function DownPaymentCard({ application }: CreditSectionProps) {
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
            <dd className="mt-0.5 text-sm">{moneyOrDash(value)}</dd>
          </div>
        ))}
      </dl>
    </InfoBlock>
  );
}
