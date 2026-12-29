import { ArrowUpRight, ClipboardList, ShieldCheck, Tag } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { dayOrDash, labelOf, moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import {
  ACCIDENT_OPTIONS,
  APPRAISAL_TEXT,
  CONDITION_OPTIONS,
  LIEN_VERIFICATIONS,
  OWNERSHIP,
} from '../appraisals.constants';
import { conditionText } from '../appraisals.utils';
import type { AppraisalSectionProps } from './appraisal-props.types';

const LINK = 'inline-flex items-center gap-1 text-sm font-medium underline underline-offset-2';
const BIG = 'text-lg leading-6 font-bold';

/** Ownership and lien, the condition and the valuation of the vehicle. */
export function AppraisalDetails({ appraisal }: AppraisalSectionProps) {
  const [lien] = appraisal.liens;
  const verification = lien && LIEN_VERIFICATIONS[lien.verification_status];
  const range =
    appraisal.market_low === null || appraisal.market_high === null
      ? '—'
      : `${moneyOrDash(appraisal.market_low)} – ${moneyOrDash(appraisal.market_high)}`;

  return (
    <>
      <InfoBlock
        icon={ShieldCheck}
        title={APPRAISAL_TEXT.OWNERSHIP_TITLE}
        badge={
          verification && (
            <Badge tone={verification.tone} icon={ShieldCheck}>
              {verification.label}
            </Badge>
          )
        }
      >
        <DetailGrid
          columns={4}
          items={[
            {
              label: APPRAISAL_TEXT.OWNERSHIP,
              value: lien ? OWNERSHIP[lien.ownership_status] : '—',
            },
            { label: APPRAISAL_TEXT.LENDER, value: textOrDash(lien?.lender_name) },
            { label: APPRAISAL_TEXT.PAYOFF, value: moneyOrDash(lien?.payoff_amount ?? null) },
            {
              label: APPRAISAL_TEXT.VALID_UNTIL,
              value: dayOrDash(lien?.payoff_valid_until ?? null),
            },
          ]}
        />
      </InfoBlock>
      <InfoBlock
        icon={ClipboardList}
        title={APPRAISAL_TEXT.CONDITION_TITLE}
        action={
          <div className="flex flex-wrap justify-end gap-x-4">
            {appraisal.carfax_url && (
              <a href={appraisal.carfax_url} target="_blank" rel="noreferrer" className={LINK}>
                {APPRAISAL_TEXT.VIEW_CARFAX}
                <ArrowUpRight size={14} />
              </a>
            )}
            {appraisal.inspection_url && (
              <a href={appraisal.inspection_url} target="_blank" rel="noreferrer" className={LINK}>
                {APPRAISAL_TEXT.VIEW_INSPECTION}
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        }
      >
        <DetailGrid
          columns={6}
          items={[
            {
              label: APPRAISAL_TEXT.MECHANICAL,
              value: labelOf(CONDITION_OPTIONS, appraisal.mechanical_condition),
            },
            {
              label: APPRAISAL_TEXT.INTERIOR,
              value: labelOf(CONDITION_OPTIONS, appraisal.interior_condition),
            },
            {
              label: APPRAISAL_TEXT.EXTERIOR,
              value: labelOf(CONDITION_OPTIONS, appraisal.exterior_condition),
            },
            {
              label: APPRAISAL_TEXT.TIRES,
              value: conditionText(appraisal.tire_condition),
            },
            {
              label: APPRAISAL_TEXT.ACCIDENTS,
              value: labelOf(ACCIDENT_OPTIONS, appraisal.accident_history),
            },
            { label: APPRAISAL_TEXT.RECON, value: moneyOrDash(appraisal.recon_estimate) },
          ]}
        />
      </InfoBlock>
      <InfoBlock icon={Tag} title={APPRAISAL_TEXT.VALUATION_TITLE}>
        <DetailGrid
          columns={4}
          items={[
            {
              label: APPRAISAL_TEXT.EXPECTS,
              value: <span className={BIG}>{moneyOrDash(appraisal.expected_price)}</span>,
            },
            {
              label: APPRAISAL_TEXT.ACCEPTED_OFFER,
              value: <span className={BIG}>{moneyOrDash(appraisal.accepted_value)}</span>,
            },
            {
              label: APPRAISAL_TEXT.PAYOFF,
              value: <span className={BIG}>{moneyOrDash(appraisal.total_payoff)}</span>,
            },
            {
              label: APPRAISAL_TEXT.NET_EQUITY,
              value: <span className={BIG}>{moneyOrDash(appraisal.net_equity)}</span>,
            },
          ]}
        />
        <DetailGrid
          items={[
            { label: APPRAISAL_TEXT.MARKET_RANGE, value: range },
            { label: APPRAISAL_TEXT.WHOLESALE, value: moneyOrDash(appraisal.wholesale_value) },
            { label: APPRAISAL_TEXT.RETAIL, value: moneyOrDash(appraisal.retail_potential) },
          ]}
        />
      </InfoBlock>
    </>
  );
}
