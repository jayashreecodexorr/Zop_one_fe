import type { ReactNode } from 'react';
import type { YesNo } from './lead-contact.types';
import type { LeadDetail, LeadType } from './leads.types';

/**
 * Worked out by the backend: no_contact while nobody tried, attempted after a try without an answer,
 * engaged once the customer answered.
 */
export type Engagement = 'no_contact' | 'attempted' | 'engaged';
export type Timeframe =
  'today' | 'this_week' | 'this_month' | 'one_to_three_months' | 'later' | 'undecided';
/** How often the payment goal is paid. */
export type PaymentFrequency = 'weekly' | 'bi_weekly' | 'monthly';
/** A code of the dealership's own list of documents, for example drivers_license. */
export type RequestedItemKey = string;
/**
 * requested: we asked and wait; received: the customer sent it; verified: we checked it; rejected:
 * it must be sent again; waived: not needed any more.
 */
export type RequestedStatus = 'requested' | 'received' | 'verified' | 'rejected' | 'waived';
/** missing: not asked for yet. */
export type RequestedItemStatus = RequestedStatus | 'missing';

/** What the customer wants to spend; amounts in dollars, null when not known yet. */
export interface LeadProfile {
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
  label: string;
  status: RequestedItemStatus;
  /** Null until it is asked for; this and the fields below are absent on demo leads. */
  id?: string | null;
  /** YYYY-MM-DD */
  due_on?: string | null;
  /** Why it was rejected or waived. */
  reason?: string | null;
}

/** A document as PATCH /leads/:id takes it. */
export interface RequestedItemDto {
  document_type: RequestedItemKey;
  status: Extract<RequestedItemStatus, 'received' | 'requested' | 'missing'>;
  due_on?: string | null;
}

/** PATCH /requested-items/:id; the lead reloads after it. */
export interface UpdateItemArgs {
  id: string;
  lead_id: string;
  body: { status: RequestedStatus; due_on: string | null; reason: string | null };
}

export interface ItemDialogProps extends LeadFormDialogProps {
  item: RequestedItem & { id: string };
}

export interface RequestedItemRowProps extends LeadCardProps {
  item: RequestedItem;
  /** The request for it is on its way. */
  isAsking: boolean;
  isDisabled: boolean;
  onRequest: () => void;
  onReceived: () => void;
}

/** The badges of the tabs. */
export interface LeadTabCounts {
  inquiries: number;
  appraisals: number;
  vehicles: number;
  tasks: number;
  notes: number;
}

export type ConversationState = 'open' | 'closed';

/** The first time each milestone was reached. */
export interface LeadMilestones {
  created_at: string;
  first_contact_at: string | null;
  first_booking_at: string | null;
  first_visit_at: string | null;
  first_drive_at: string | null;
  first_quote_at: string | null;
  sold_at: string | null;
}

/** More fields of a real lead. */
export interface LeadFormFields {
  payment_frequency: PaymentFrequency | null;
  max_biweekly_budget: number | null;
  has_trade: YesNo | null;
  cosigner_available: YesNo | null;
  /** YYYY-MM-DD */
  store_visit_date: string | null;
  /** When the customer plans to come back. */
  be_back_at: string | null;
  /** The id of the ad platform, as text: it can start with zeros. */
  social_lead_id?: string | null;
  conversation_state: ConversationState;
  /** What the customer wrote when the lead came in. */
  original_message: string | null;
  subsource_id: string | null;
  lead_type: LeadType | null;
  finance_advisor_id: string | null;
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

export interface CustomRowsProps {
  leadId: string;
}

export interface LabelledValue {
  label: string;
  value: ReactNode;
}
