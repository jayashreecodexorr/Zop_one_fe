import { PencilLine, Plus, UserRound, Wallet } from 'lucide-react';
import { useLeadOptions } from '@/modules/leads';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { CREDIT_TEXT } from '../credit.constants';
import { formatMonths } from '../credit.utils';
import type { ApplicantSectionProps } from './credit-props.types';
import { dayOrDash, moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import { todayKey } from '@/shared/utils/format-date';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { AddressSection } from './address-section';
import { CreditCheckSection } from './credit-check-section';
import { JobSection } from './job-section';
import { MaskedValue } from './masked-value';

/** One applicant: personal details, homes, jobs and income, as four sections. */
export function ApplicantSection({
  application,
  applicant,
  onAddCoApplicant,
  onEdit,
}: ApplicantSectionProps) {
  const { labelOf } = useLeadOptions();
  const isPrimary = applicant.role === 'primary';
  const masked = { leadId: application.lead_id, applicantId: applicant.id } as const;
  const home = applicant.addresses.find(({ address_type: type }) => type === 'current_home');
  const name = `${applicant.first_name} ${applicant.last_name}`.trim();

  return (
    <>
      <InfoBlock
        icon={UserRound}
        title={isPrimary ? CREDIT_TEXT.APPLICANT : name}
        badge={
          !isPrimary && <Badge tone="primary">{labelOf('co_applicant_role', applicant.role)}</Badge>
        }
        action={
          isPrimary ? (
            <Button
              variant="outline"
              size="sm"
              className="border-transparent"
              onClick={onAddCoApplicant}
            >
              <Plus size={14} />
              {CREDIT_TEXT.ADD_CO_APPLICANT}
            </Button>
          ) : (
            <IconButton icon={PencilLine} label={CREDIT_TEXT.EDIT_APPLICANT} onClick={onEdit} />
          )
        }
      >
        <DetailGrid
          columns={5}
          items={[
            { label: CREDIT_TEXT.FIRST_NAME, value: textOrDash(applicant.first_name) },
            ...(applicant.middle_name
              ? [{ label: CREDIT_TEXT.MIDDLE_NAME, value: applicant.middle_name }]
              : []),
            { label: CREDIT_TEXT.LAST_NAME, value: textOrDash(applicant.last_name) },
            ...(isPrimary
              ? []
              : [
                  {
                    label: CREDIT_TEXT.RELATIONSHIP,
                    value: labelOf('relationship', applicant.relationship),
                  },
                ]),
            { label: CREDIT_TEXT.DATE_OF_BIRTH, value: dayOrDash(applicant.date_of_birth) },
            {
              label: CREDIT_TEXT.LICENCE,
              value: (
                <MaskedValue {...masked} field="licence_number" masked={applicant.licence_number} />
              ),
            },
            { label: CREDIT_TEXT.LICENCE_EXPIRY, value: dayOrDash(applicant.licence_expiry) },
            {
              label: CREDIT_TEXT.SIN,
              value: <MaskedValue {...masked} field="sin" masked={applicant.sin} />,
            },
            {
              label: CREDIT_TEXT.MARITAL,
              value: labelOf('marital_status', applicant.marital_status),
            },
            {
              label: CREDIT_TEXT.RESIDENCE,
              value: labelOf('housing_status', home?.housing_status),
            },
            {
              label:
                home?.housing_status === 'rent'
                  ? CREDIT_TEXT.MONTHLY_RENT
                  : CREDIT_TEXT.MONTHLY_HOUSING,
              value: moneyOrDash(home?.monthly_housing_payment ?? null),
            },
            {
              label: CREDIT_TEXT.RESIDENCY,
              value: labelOf('residency_status', applicant.residency_status),
            },
            {
              label: CREDIT_TEXT.TIME_IN_CANADA,
              value:
                applicant.months_in_country === null
                  ? '—'
                  : formatMonths(applicant.months_in_country),
            },
            ...(applicant.permit_expiry
              ? [
                  { label: CREDIT_TEXT.PERMIT_EXPIRY, value: dayOrDash(applicant.permit_expiry) },
                  {
                    label: CREDIT_TEXT.PERMIT_REMAINING,
                    value:
                      applicant.permit_expiry < todayKey() ? (
                        <span className="text-danger">{CREDIT_TEXT.PERMIT_EXPIRED}</span>
                      ) : (
                        formatMonths(applicant.permit_remaining_months ?? 0)
                      ),
                  },
                ]
              : []),
          ]}
        />
      </InfoBlock>
      <AddressSection lead_id={application.lead_id} applicant={applicant} />
      <JobSection lead_id={application.lead_id} applicant={applicant} />
      <InfoBlock icon={Wallet} title={CREDIT_TEXT.INCOME}>
        <DetailGrid
          columns={4}
          items={[
            { label: CREDIT_TEXT.GROSS_SHORT, value: moneyOrDash(applicant.gross_monthly_income) },
            { label: CREDIT_TEXT.OTHER_SHORT, value: moneyOrDash(applicant.other_monthly_income) },
            {
              label: CREDIT_TEXT.SOURCE_SHORT,
              value: textOrDash(applicant.other_income_description),
            },
            {
              label: CREDIT_TEXT.TOTAL_INCOME,
              value: (
                <span className="font-bold">{moneyOrDash(applicant.total_monthly_income)}</span>
              ),
            },
            {
              label: CREDIT_TEXT.PAY_FREQUENCY,
              value: labelOf('pay_frequency', applicant.pay_frequency),
            },
            {
              label: CREDIT_TEXT.VERIFICATION,
              value: labelOf('income_verification', applicant.income_verification),
            },
            {
              label: CREDIT_TEXT.PAYSTUBS,
              value: labelOf('paystubs_available', applicant.paystubs_available),
            },
          ]}
        />
        {applicant.income_comments && (
          <p className="text-xs">
            <span className="text-muted">{CREDIT_TEXT.INCOME_COMMENTS}:</span>{' '}
            {applicant.income_comments}
          </p>
        )}
      </InfoBlock>
      <CreditCheckSection application={application} applicant={applicant} />
    </>
  );
}
