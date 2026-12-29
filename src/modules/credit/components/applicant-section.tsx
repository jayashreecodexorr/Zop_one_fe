import { Briefcase, House, PencilLine, Plus, UserRound, Wallet } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import {
  ADDRESS_TYPES,
  CREDIT_TEXT,
  EMPLOYMENT_TYPES,
  HOUSING_OPTIONS,
  MARITAL_OPTIONS,
  RELATIONSHIP_OPTIONS,
  ROLES,
} from '../credit.constants';
import type { ApplicantSectionProps } from './credit-props.types';
import { dayOrDash, labelOf, moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import { formatMonths } from '../credit.utils';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { MaskedValue } from './masked-value';

/** One applicant: personal details, homes, jobs and income, as four sections. */
export function ApplicantSection({
  application,
  applicant,
  onAddCoApplicant,
  onEdit,
}: ApplicantSectionProps) {
  const isPrimary = applicant.role === 'primary';
  const masked = { leadId: application.lead_id, applicantId: applicant.id } as const;
  const name = `${applicant.first_name} ${applicant.last_name}`.trim();

  return (
    <>
      <InfoBlock
        icon={UserRound}
        title={isPrimary ? CREDIT_TEXT.APPLICANT : name}
        badge={!isPrimary && <Badge tone="primary">{ROLES[applicant.role]}</Badge>}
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
            { label: CREDIT_TEXT.LAST_NAME, value: textOrDash(applicant.last_name) },
            ...(isPrimary
              ? []
              : [
                  {
                    label: CREDIT_TEXT.RELATIONSHIP,
                    value: labelOf(RELATIONSHIP_OPTIONS, applicant.relationship),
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
              value: labelOf(MARITAL_OPTIONS, applicant.marital_status),
            },
            {
              label: CREDIT_TEXT.RESIDENCE,
              value: labelOf(HOUSING_OPTIONS, applicant.housing_status),
            },
            {
              label:
                applicant.housing_status === 'rent'
                  ? CREDIT_TEXT.MONTHLY_RENT
                  : CREDIT_TEXT.MONTHLY_HOUSING,
              value: moneyOrDash(applicant.monthly_housing_payment),
            },
          ]}
        />
      </InfoBlock>
      <InfoBlock icon={House} title={CREDIT_TEXT.ADDRESSES}>
        {applicant.addresses.length === 0 ? (
          <p className="text-muted text-xs">{CREDIT_TEXT.NO_ADDRESS}</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 text-sm">
            {applicant.addresses.map((address) => (
              <div key={address.id} className="min-w-0">
                <p className="text-muted text-xs">{ADDRESS_TYPES[address.address_type]}</p>
                <p>{[address.unit_number, address.street_address].filter(Boolean).join('-')}</p>
                <p>
                  {address.city}, {address.province} {address.postal_code}
                </p>
                <p>{formatMonths(address.duration_months)}</p>
              </div>
            ))}
          </div>
        )}
      </InfoBlock>
      <InfoBlock icon={Briefcase} title={CREDIT_TEXT.EMPLOYMENT}>
        {applicant.employment.length === 0 ? (
          <p className="text-muted text-xs">{CREDIT_TEXT.NO_EMPLOYMENT}</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 text-sm">
            {applicant.employment.map((job) => (
              <div key={job.id} className="min-w-0">
                <p className="text-muted text-xs">
                  {job.period === 'current'
                    ? CREDIT_TEXT.CURRENT_EMPLOYER
                    : CREDIT_TEXT.PREVIOUS_EMPLOYER}
                </p>
                <p>{textOrDash(job.employer_name)}</p>
                <p>
                  {[job.occupation, EMPLOYMENT_TYPES[job.employment_type]]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p>
                  {[
                    job.duration_months !== null && formatMonths(job.duration_months),
                    job.employer_phone,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </InfoBlock>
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
          ]}
        />
      </InfoBlock>
    </>
  );
}
