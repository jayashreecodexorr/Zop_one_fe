/** The 19 statuses of the field dictionary; sold never changes again. */
export type LeadStatus =
  | 'not_contacted'
  | 'follow_up_required'
  | 'returning_later'
  | 'attempted_1'
  | 'attempted_2'
  | 'attempted_3'
  | 'attempted_4'
  | 'working'
  | 'vehicle_not_available'
  | 'budget_too_low'
  | 'in_finance'
  | 'pre_qualified'
  | 'not_qualified'
  | 'only_sell'
  | 'appointment_booked'
  | 'sold'
  | 'acquired'
  | 'junk_lead'
  | 'bought_elsewhere';

/** One entry of GET /leads/statuses. */
export interface LeadStatusItem {
  code: LeadStatus;
  label: string;
  /** False when the status closes the lead. */
  is_open: boolean;
}

export interface LeadStatusBadgeProps {
  status: LeadStatus;
}
