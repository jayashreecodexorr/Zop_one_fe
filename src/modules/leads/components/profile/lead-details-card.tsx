import { ClipboardList } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Card } from '@/shared/components/ui/card';
import { formatCurrency } from '@/shared/utils/format-currency';
import { LEAD_TYPES } from '../../leads.constants';
import {
  CUSTOMER_KINDS,
  DEFAULT_FREQUENCY,
  PAYMENT_PERIODS,
  PROFILE_TEXT,
  TIMEFRAMES,
} from '../../lead-profile.constants';
import type { LabelledValue, LeadCardProps, LeadProfile } from '../../lead-profile.types';

const ProfileDialog = dynamic(() => import('./profile-dialog').then((file) => file.ProfileDialog));

const money = (amount: number | null): string =>
  amount === null ? PROFILE_TEXT.NOT_SET : formatCurrency(amount);

const budgetOf = ({ budget_min: budgetMin, budget_max: budgetMax }: LeadProfile): string =>
  budgetMin === null && budgetMax === null
    ? PROFILE_TEXT.NOT_SET
    : `${money(budgetMin)} – ${money(budgetMax)}`;

/** What the customer wants to spend and when; Edit changes it. */
export function LeadDetailsCard({ lead }: LeadCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { profile, fields } = lead;
  const period = PAYMENT_PERIODS[fields?.payment_frequency ?? DEFAULT_FREQUENCY];
  const rows: LabelledValue[] = [
    { label: PROFILE_TEXT.TYPE, value: CUSTOMER_KINDS[profile.customer_kind] },
    { label: PROFILE_TEXT.INTEREST, value: LEAD_TYPES[lead.purchase_type] },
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
      value: profile.purchase_timeframe
        ? TIMEFRAMES[profile.purchase_timeframe]
        : PROFILE_TEXT.NOT_SET,
    },
  ];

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
      </dl>
      {isEditing && <ProfileDialog lead={lead} onClose={() => setIsEditing(false)} />}
    </Card>
  );
}
