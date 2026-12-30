import { ClipboardCheck, PencilLine } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Badge } from '@/shared/components/ui/badge';
import { IconButton } from '@/shared/components/ui/icon-button';
import { ToneSelect } from '@/shared/components/ui/tone-select';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { notify } from '@/shared/utils/notify';
import { useUpdateCreditApplicationMutation } from '../credit.api';
import { CREDIT_STATUS_TONES, CREDIT_TEXT, DECIDED } from '../credit.constants';
import type { CreditStatus } from '../credit.types';
import type { CreditSectionProps } from './credit-props.types';
import { dayOrDash, moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import { formatAmount } from '@/shared/utils/format-currency';
import { needsDecision } from '../credit.utils';
import { DecisionDialog } from './decision-dialog';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { DetailGrid } from '@/shared/components/ui/detail-grid';

/** The status of the application and the lender's answer. */
export function CreditStatusCard({ application }: CreditSectionProps) {
  const [update, { isLoading }] = useUpdateCreditApplicationMutation();
  const [decided, setDecided] = useState<CreditStatus>();
  const { labelOf, optionsOf } = useLeadOptions();
  const tone = CREDIT_STATUS_TONES[application.status];

  const changeStatus = (next: CreditStatus) => {
    // The lender's answer is asked first; saving it changes the status too
    if (needsDecision(application, next)) return setDecided(next);
    void update({ lead_id: application.lead_id, body: { status: next } }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(CREDIT_TEXT.SAVED),
    );
  };
  const conditions = application.conditions
    .map((code) => labelOf('credit_condition', code))
    .join(', ');

  const hasDecision = application.lender_id !== null || DECIDED.includes(application.status);
  const { estimated_payment: payment, payment_frequency: frequency } = application;

  const statusNode = application.can_see_details ? (
    <span className="flex items-center gap-1">
      <ToneSelect
        label={CREDIT_TEXT.STATUS_LABEL}
        options={optionsOf('credit_status', application.status)}
        value={application.status}
        onChange={changeStatus}
        tone={tone}
        isBusy={isLoading}
      />
      {hasDecision && (
        <IconButton
          icon={PencilLine}
          label={CREDIT_TEXT.EDIT_DECISION}
          iconSize={15}
          onClick={() => setDecided(application.status)}
        />
      )}
    </span>
  ) : (
    <Badge tone={tone}>{labelOf('credit_status', application.status)}</Badge>
  );

  return (
    <InfoBlock icon={ClipboardCheck} title={CREDIT_TEXT.STATUS_CARD} action={statusNode}>
      <DetailGrid
        items={[
          { label: CREDIT_TEXT.LENDER, value: textOrDash(application.lender_name) },
          { label: CREDIT_TEXT.DECISION_DATE, value: dayOrDash(application.decision_date) },
          {
            label: CREDIT_TEXT.CONDITIONS,
            value: <span title={conditions}>{conditions || COMMON_TEXT.NONE}</span>,
          },
          { label: CREDIT_TEXT.APPROVED_AMOUNT, value: moneyOrDash(application.approved_amount) },
          {
            label: CREDIT_TEXT.RATE_SHORT,
            value:
              application.interest_rate_pct === null ? '—' : `${application.interest_rate_pct}%`,
          },
          {
            label: CREDIT_TEXT.TERM_SHORT,
            value:
              application.term_months === null
                ? '—'
                : `${application.term_months} ${CREDIT_TEXT.MONTHS}`,
          },
          ...(payment !== null
            ? [
                {
                  label: frequency
                    ? `${labelOf('installment_frequency', frequency)} ${CREDIT_TEXT.PAYMENT}`
                    : CREDIT_TEXT.ESTIMATED_SHORT,
                  value: formatAmount(payment),
                },
              ]
            : []),
          ...(application.approval_expiry
            ? [
                {
                  label: CREDIT_TEXT.APPROVAL_EXPIRY,
                  value: dayOrDash(application.approval_expiry),
                },
              ]
            : []),
        ]}
      />
      {decided && (
        <DecisionDialog
          application={application}
          status={decided}
          onClose={() => setDecided(undefined)}
        />
      )}
    </InfoBlock>
  );
}
