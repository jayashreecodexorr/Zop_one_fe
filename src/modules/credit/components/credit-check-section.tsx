import { PencilLine, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Badge } from '@/shared/components/ui/badge';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { IconButton } from '@/shared/components/ui/icon-button';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { dayOrDash, textOf, textOrDash } from '@/shared/utils/display-value';
import { formatDateTime } from '@/shared/utils/format-date';
import { CONSENT_TONES, CREDIT_TEXT } from '../credit.constants';
import type { CreditCheckProps } from './applicant-form.types';
import { CreditCheckDialog } from './credit-check-dialog';

/** Consent and bureau data of one applicant; its files are in Documents. */
export function CreditCheckSection({ application, applicant }: CreditCheckProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { labelOf } = useLeadOptions();
  const { consent_status: consent, consent_at: consentAt } = applicant;

  return (
    <InfoBlock
      icon={ShieldCheck}
      title={CREDIT_TEXT.CREDIT_CHECK}
      badge={<Badge tone={CONSENT_TONES[consent]}>{labelOf('consent_status', consent)}</Badge>}
      action={
        <IconButton
          icon={PencilLine}
          label={CREDIT_TEXT.EDIT_CREDIT_CHECK}
          iconSize={15}
          onClick={() => setIsEditing(true)}
        />
      }
    >
      <DetailGrid
        columns={5}
        items={[
          {
            label: CREDIT_TEXT.CONSENT_AT,
            value: textOrDash(consentAt && formatDateTime(consentAt)),
          },
          { label: CREDIT_TEXT.EQUIFAX, value: textOrDash(textOf(applicant.equifax_score)) },
          { label: CREDIT_TEXT.TRANSUNION, value: textOrDash(textOf(applicant.transunion_score)) },
          { label: CREDIT_TEXT.RATING, value: labelOf('credit_rating', applicant.credit_rating) },
          { label: CREDIT_TEXT.REPORT_DATE, value: dayOrDash(applicant.report_date) },
        ]}
      />
      {applicant.credit_comments && (
        <p className="text-xs">
          <span className="text-muted">{CREDIT_TEXT.CREDIT_COMMENTS}:</span>{' '}
          {applicant.credit_comments}
        </p>
      )}
      {isEditing && (
        <CreditCheckDialog
          application={application}
          applicant={applicant}
          onClose={() => setIsEditing(false)}
        />
      )}
    </InfoBlock>
  );
}
