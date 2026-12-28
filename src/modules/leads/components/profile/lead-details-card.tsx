import { ClipboardList } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { formatCurrency } from '@/shared/utils/format-currency';
import { LEAD_TYPES } from '../../leads.constants';
import { CUSTOMER_KINDS, PROFILE_TEXT, TIMEFRAMES } from '../../lead-profile.constants';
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
  const { profile } = lead;
  const rows: LabelledValue[] = [
    { label: PROFILE_TEXT.BUDGET, value: budgetOf(profile) },
    {
      label: PROFILE_TEXT.PAYMENT_GOAL,
      value:
        profile.payment_goal === null
          ? PROFILE_TEXT.NOT_SET
          : `~ ${money(profile.payment_goal)} ${PROFILE_TEXT.PER_MONTH}`,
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
          className="border-line rounded-md border px-2 py-0.5 text-xs font-medium hover:bg-slate-50"
        >
          {PROFILE_TEXT.EDIT}
        </button>
      }
    >
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1.5 text-xs">
        <dt className="text-muted">{PROFILE_TEXT.TYPE}</dt>
        <dd>
          <Badge tone="neutral">{CUSTOMER_KINDS[profile.customer_kind]}</Badge>
        </dd>
        <dt className="text-muted">{PROFILE_TEXT.INTEREST}</dt>
        <dd>
          <Badge tone="neutral">{LEAD_TYPES[lead.purchase_type]}</Badge>
        </dd>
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
