import { ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { ToneSelect } from '@/shared/components/ui/tone-select';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { notify } from '@/shared/utils/notify';
import { useUpdateCreditApplicationMutation } from '../credit.api';
import {
  CONDITION_OPTIONS,
  CREDIT_STATUS_OPTIONS,
  CREDIT_STATUSES,
  CREDIT_TEXT,
} from '../credit.constants';
import type { CreditStatus } from '../credit.types';
import type { CreditSectionProps } from './credit-props.types';
import { dayOrDash, moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import { needsDecision } from '../credit.utils';
import { DecisionDialog } from './decision-dialog';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { DetailGrid } from '@/shared/components/ui/detail-grid';

/** The status of the application and the lender's answer. */
export function CreditStatusCard({ application }: CreditSectionProps) {
  const [update, { isLoading }] = useUpdateCreditApplicationMutation();
  const [decided, setDecided] = useState<CreditStatus>();
  const { tone, label: statusLabel } = CREDIT_STATUSES[application.status];

  const changeStatus = (next: CreditStatus) => {
    // The lender's answer is asked first; saving it changes the status too
    if (needsDecision(application, next)) return setDecided(next);
    void update({ lead_id: application.lead_id, body: { status: next } }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(CREDIT_TEXT.SAVED),
    );
  };
  const conditions = CONDITION_OPTIONS.filter(({ value }) => application.conditions.includes(value))
    .map(({ label }) => label)
    .join(', ');

  const statusNode = application.can_see_details ? (
    <ToneSelect
      label={CREDIT_TEXT.STATUS_LABEL}
      options={CREDIT_STATUS_OPTIONS}
      value={application.status}
      onChange={changeStatus}
      tone={tone}
      isBusy={isLoading}
    />
  ) : (
    <Badge tone={tone}>{statusLabel}</Badge>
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
