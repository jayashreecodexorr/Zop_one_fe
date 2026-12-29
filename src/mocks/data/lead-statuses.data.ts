import type { LeadStatusItem } from '@/modules/leads';

const item = (
  code: LeadStatusItem['code'],
  label: string,
  isOpen: boolean,
  isActive: boolean,
): LeadStatusItem => ({ code, label, is_open: isOpen, is_active: isActive });

/** GET /leads/statuses of the static demo, the same list as the backend's. */
export const LEAD_STATUS_ITEMS: readonly LeadStatusItem[] = [
  item('not_contacted', 'Not Contacted', true, true),
  item('follow_up_required', 'Follow-up Required', true, true),
  item('returning_later', 'Returning Later', true, true),
  item('attempted_1', 'Attempted 1', true, false),
  item('attempted_2', 'Attempted 2', true, false),
  item('attempted_3', 'Attempted 3', true, false),
  item('attempted_4', 'Attempted 4', true, false),
  item('working', 'Working', true, true),
  item('junk_lead', 'Junk Lead', false, false),
  item('vehicle_not_available', 'Vehicle Not Available', true, false),
  item('budget_too_low', 'Budget Too Low', true, false),
  item('in_finance', 'In Finance', true, true),
  item('pre_qualified', 'Pre-qualified', true, false),
  item('not_qualified', 'Not Qualified', true, false),
  item('bought_elsewhere', 'Bought Elsewhere', false, false),
  item('sold', 'Sold', false, true),
  item('only_sell', 'Only Sell', true, false),
  item('acquired', 'Acquired', false, false),
  item('appointment_booked', 'Appointment Booked', true, false),
  item('open', 'Open', true, false),
  item('nurture', 'Nurture', true, false),
  item('lost', 'Lost', false, true),
  item('junk', 'Junk', false, true),
];
