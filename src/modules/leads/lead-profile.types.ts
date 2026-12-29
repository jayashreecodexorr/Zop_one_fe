import type { LeadDetail } from './leads.types';

/**
 * How much the customer talks back, from their last reply (message, answered call or confirmed
 * appointment): engaged within 48 hours, cooling within 7 days, cold after that, no_response when
 * the customer never answered.
 */
export type Engagement = 'engaged' | 'cooling' | 'cold' | 'no_response';
/** Every lead is retail for now; business (fleet) buyers may come later. */
export type CustomerKind = 'retail';
export type Timeframe =
  'today' | 'this_week' | 'this_month' | 'three_months' | 'later' | 'undecided' | 'browsing';
/** How often the payment goal is paid. */
export type PaymentFrequency = 'weekly' | 'bi_weekly' | 'monthly';
export type RequestedItemKey = 'drivers_license' | 'insurance' | 'proof_of_income' | 'trade_payoff';
/** received: the customer sent it; requested: we asked and wait; missing: not asked yet. */
export type RequestedItemStatus = 'received' | 'requested' | 'missing';

/** What the customer wants to spend; amounts in dollars, null when not known yet. */
export interface LeadProfile {
  customer_kind: CustomerKind;
  budget_min: number | null;
  budget_max: number | null;
  /** Payment the customer aims for, once per payment_frequency. */
  payment_goal: number | null;
  max_down_payment: number | null;
  purchase_timeframe: Timeframe | null;
}

export interface TradeIn {
  vehicle: string;
  trade_value: number;
  /** Still owed on the vehicle; equity is value minus payoff. */
  payoff_amount: number;
  /** The customer accepted the trade value. */
  is_agreed: boolean;
}

/** A trade-in given on Create or Edit Lead; the team agrees on its value later. */
export type TradeInDto = Omit<TradeIn, 'is_agreed'>;

export interface RequestedItem {
  document_type: RequestedItemKey;
  status: RequestedItemStatus;
}

/** Part of GET /leads/:id: the deal side of the lead, shown on the left of the lead page. */
export interface LeadDealInfo {
  engagement: Engagement;
  /** When the customer last answered; null when never. */
  last_contact_at: string | null;
  /** Marked by the team to watch it; only a sign, nothing else changes. */
  is_flagged: boolean;
  profile: LeadProfile;
  trade_in: TradeIn | null;
  requested_items: RequestedItem[];
}

export interface LeadCardProps {
  lead: LeadDetail;
}

/** The form Quick Actions opens. */
export type QuickActionDialog = 'appointment' | 'task' | 'items';

export interface EngagementBadgeProps {
  engagement: Engagement;
}

export interface LeadFormDialogProps extends LeadCardProps {
  onClose: () => void;
}

export interface ProfileAmountField {
  key: 'budget_min' | 'budget_max' | 'payment_goal' | 'max_down_payment';
  label: string;
}

export interface LabelledValue {
  label: string;
  value: string;
}
