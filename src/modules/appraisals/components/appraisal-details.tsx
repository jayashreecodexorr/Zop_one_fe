import { ArrowUpRight, ClipboardList, PencilLine, ShieldCheck, Tag } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Badge } from '@/shared/components/ui/badge';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { IconButton } from '@/shared/components/ui/icon-button';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { dayOrDash, moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import { APPRAISAL_TEXT, LIEN_VERIFICATIONS } from '../appraisals.constants';
import type { AppraisalEditor, AppraisalSectionProps } from './appraisal-props.types';
import { ConditionDialog } from './condition-dialog';
import { LienDialog } from './lien-dialog';

const LINK = 'inline-flex items-center gap-1 text-sm font-medium underline underline-offset-2';
const BIG = 'text-lg leading-6 font-bold';

/** Ownership and lien, the condition and the valuation of the vehicle. */
export function AppraisalDetails({ appraisal }: AppraisalSectionProps) {
  const { labelOf, optionsOf } = useLeadOptions();
  const [editing, setEditing] = useState<AppraisalEditor>();
  const close = () => setEditing(undefined);
  // The badge shows the first row that still needs work
  const open = appraisal.liens.find(
    ({ verification_status: status }) => status === 'pending' || status === 'disputed',
  );
  const status = (open ?? appraisal.liens[0])?.verification_status;
  const verification = status && LIEN_VERIFICATIONS[status];
  const liens = appraisal.liens.length > 0 ? appraisal.liens : [undefined];
  const described = [
    { label: APPRAISAL_TEXT.BRAKES, value: appraisal.brake_condition },
    { label: APPRAISAL_TEXT.WARNING_LIGHTS, value: appraisal.warning_lights },
    { label: APPRAISAL_TEXT.PAINTED, value: appraisal.painted_repaired },
    { label: APPRAISAL_TEXT.RECON_ITEMS, value: appraisal.recon_items },
  ].filter(({ value }) => value);
  // The tires may also be described in words
  const tires = optionsOf('vehicle_condition').find(
    ({ value }) => value === appraisal.tire_condition,
  )?.label;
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
        action={
          <IconButton
            icon={PencilLine}
            label={APPRAISAL_TEXT.EDIT_LIENS}
            iconSize={15}
            onClick={() => setEditing('liens')}
          />
        }
      >
        {liens.map((lien, index) => (
          <DetailGrid
            key={lien?.id ?? index}
            columns={4}
            items={[
              {
                label: APPRAISAL_TEXT.OWNERSHIP,
                value: labelOf('ownership_status', lien?.ownership_status),
              },
              { label: APPRAISAL_TEXT.LENDER, value: textOrDash(lien?.lender_name) },
              { label: APPRAISAL_TEXT.PAYOFF, value: moneyOrDash(lien?.payoff_amount ?? null) },
              {
                label: APPRAISAL_TEXT.VALID_UNTIL,
                value: `${dayOrDash(lien?.payoff_valid_until ?? null)}${lien?.is_payoff_expired ? ` (${APPRAISAL_TEXT.EXPIRED})` : ''}`,
              },
            ]}
          />
        ))}
      </InfoBlock>
      <InfoBlock
        icon={ClipboardList}
        title={APPRAISAL_TEXT.CONDITION_TITLE}
        action={
          <div className="flex flex-wrap items-center justify-end gap-x-4">
            {appraisal.carfax_report && (
              <a href={appraisal.carfax_report} target="_blank" rel="noreferrer" className={LINK}>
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
            <IconButton
              icon={PencilLine}
              label={APPRAISAL_TEXT.EDIT_CONDITION}
              iconSize={15}
              onClick={() => setEditing('condition')}
            />
          </div>
        }
      >
        <DetailGrid
          columns={6}
          items={[
            {
              label: APPRAISAL_TEXT.MECHANICAL,
              value: labelOf('vehicle_condition', appraisal.mechanical_condition),
            },
            {
              label: APPRAISAL_TEXT.INTERIOR,
              value: labelOf('vehicle_condition', appraisal.interior_condition),
            },
            {
              label: APPRAISAL_TEXT.EXTERIOR,
              value: labelOf('vehicle_condition', appraisal.exterior_condition),
            },
            {
              label: APPRAISAL_TEXT.TIRES,
              value: tires ?? textOrDash(appraisal.tire_condition),
            },
            {
              label: APPRAISAL_TEXT.ACCIDENTS,
              value: labelOf('accident_history', appraisal.accident_history),
            },
            { label: APPRAISAL_TEXT.RECON, value: moneyOrDash(appraisal.recon_estimate) },
          ]}
        />
        {described.length > 0 && <DetailGrid columns={4} items={described} />}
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
          columns={4}
          items={[
            { label: APPRAISAL_TEXT.MARKET_RANGE, value: range },
            { label: APPRAISAL_TEXT.WHOLESALE, value: moneyOrDash(appraisal.wholesale_value) },
            {
              label: APPRAISAL_TEXT.APPROVED_VALUE,
              value: moneyOrDash(appraisal.approved_value ?? null),
            },
            { label: APPRAISAL_TEXT.RETAIL, value: moneyOrDash(appraisal.retail_potential) },
          ]}
        />
      </InfoBlock>
      {editing === 'liens' && <LienDialog appraisal={appraisal} onClose={close} />}
      {editing === 'condition' && <ConditionDialog appraisal={appraisal} onClose={close} />}
    </>
  );
}
