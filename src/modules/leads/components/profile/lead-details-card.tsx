import { ClipboardList } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Card } from '@/shared/components/ui/card';
import { formatCurrency } from '@/shared/utils/format-currency';
import { dayOrDash } from '@/shared/utils/display-value';
import { formatDateTime } from '@/shared/utils/format-date';
import type { LeadDetail } from '../../leads.types';
import { ConversationStateSelect } from './conversation-state';
import { CustomRows } from './custom-rows';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { DEFAULT_FREQUENCY, PROFILE_TEXT } from '../../lead-profile.constants';
import type { LabelledValue, LeadCardProps, LeadProfile } from '../../lead-profile.types';

const ProfileDialog = dynamic(() => import('./profile-dialog').then((file) => file.ProfileDialog));

const money = (amount: number | null): string =>
  amount === null ? PROFILE_TEXT.NOT_SET : formatCurrency(amount);

const budgetOf = ({ budget_min: budgetMin, budget_max: budgetMax }: LeadProfile): string =>
  budgetMin === null && budgetMax === null
    ? PROFILE_TEXT.NOT_SET
    : `${money(budgetMin)} – ${money(budgetMax)}`;

/** More fields of a real lead; the seldom used ones show only when they are filled in. */
const detailRowsOf = (
  lead: LeadDetail,
  labelOf: ReturnType<typeof useLeadOptions>['labelOf'],
): LabelledValue[] => {
  const { fields, customer } = lead;
  if (!fields || !customer) return [];
  const optOuts = [
    customer.email_opt_out && PROFILE_TEXT.NO_EMAIL,
    customer.sms_opt_out && PROFILE_TEXT.NO_SMS,
  ].filter(Boolean);
  const filled = [
    {
      label: PROFILE_TEXT.BIWEEKLY,
      value: fields.max_biweekly_budget && money(fields.max_biweekly_budget),
    },
    {
      label: PROFILE_TEXT.COSIGNER,
      value: fields.cosigner_available && labelOf('yes_no', fields.cosigner_available),
    },
    {
      label: PROFILE_TEXT.STORE_VISIT,
      value: fields.store_visit_date && dayOrDash(fields.store_visit_date),
    },
    {
      label: PROFILE_TEXT.PREFERRED,
      value: customer.preferred_channel && labelOf('preferred_channel', customer.preferred_channel),
    },
    {
      label: PROFILE_TEXT.LANGUAGE,
      value: customer.language_code && labelOf('language', customer.language_code),
    },
    { label: PROFILE_TEXT.SOCIAL_ID, value: fields.social_lead_id },
    { label: PROFILE_TEXT.OPT_OUT, value: optOuts.join(', ') },
  ].filter(({ value }) => value);
  return [
    ...filled,
    {
      label: PROFILE_TEXT.LAST_CONTACT,
      value: lead.last_contact_at ? formatDateTime(lead.last_contact_at) : PROFILE_TEXT.NOT_SET,
    },
    {
      label: PROFILE_TEXT.BE_BACK,
      value: fields.be_back_at ? formatDateTime(fields.be_back_at) : PROFILE_TEXT.NOT_SET,
    },
    { label: PROFILE_TEXT.CONVERSATION, value: <ConversationStateSelect lead={lead} /> },
  ];
};

/** What the customer wants to spend and when; Edit changes it. */
export function LeadDetailsCard({ lead }: LeadCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { labelOf } = useLeadOptions();
  const { profile, fields } = lead;
  const period = labelOf('payment_frequency', fields?.payment_frequency ?? DEFAULT_FREQUENCY);
  const rows: LabelledValue[] = [
    { label: PROFILE_TEXT.TYPE, value: labelOf('lead_type', fields?.lead_type) },
    { label: PROFILE_TEXT.PURCHASE, value: labelOf('purchase_type', lead.purchase_type) },
    { label: PROFILE_TEXT.BUDGET, value: budgetOf(profile) },
    {
      label: PROFILE_TEXT.PAYMENT_GOAL,
      value:
        profile.payment_goal === null
          ? PROFILE_TEXT.NOT_SET
          : `~${money(profile.payment_goal)} ${period}`,
    },
    { label: PROFILE_TEXT.DOWN_PAYMENT, value: money(profile.max_down_payment) },
    {
      label: PROFILE_TEXT.TIMEFRAME,
      value: labelOf('timeframe', profile.purchase_timeframe),
    },
    ...detailRowsOf(lead, labelOf),
  ];
  const message = fields?.original_message;

  return (
    <Card
      padding="sm"
      title={PROFILE_TEXT.DETAILS}
      icon={ClipboardList}
      action={
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="border-line rounded-md border bg-white px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
        >
          {PROFILE_TEXT.EDIT}
        </button>
      }
    >
      <dl className="grid grid-cols-[112px_minmax(0,1fr)] gap-y-1.5 text-xs">
        {rows.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
        <CustomRows leadId={lead.id} />
      </dl>
      {message && (
        <div className="mt-2 text-xs">
          <p className="text-muted">{PROFILE_TEXT.MESSAGE}</p>
          <p className="mt-0.5 max-h-24 overflow-y-auto whitespace-pre-line">{message}</p>
        </div>
      )}
      {isEditing && <ProfileDialog lead={lead} onClose={() => setIsEditing(false)} />}
    </Card>
  );
}
