import type { LeadStatusItem } from '@/modules/leads';

const item = (code: LeadStatusItem['code'], label: string, isOpen: boolean): LeadStatusItem => ({
  code,
  label,
  is_open: isOpen,
});

/** GET /leads/statuses of the static demo, the same list as the backend's. */
export const LEAD_STATUS_ITEMS: readonly LeadStatusItem[] = [
  item('not_contacted', 'Not Contacted', true),
  item('follow_up_required', 'Follow-up Required', true),
  item('returning_later', 'Returning Later', true),
  item('attempted_1', 'Attempted 1', true),
  item('attempted_2', 'Attempted 2', true),
  item('attempted_3', 'Attempted 3', true),
  item('attempted_4', 'Attempted 4', true),
  item('working', 'Working', true),
  item('junk_lead', 'Junk Lead', false),
  item('vehicle_not_available', 'Vehicle Not Available', true),
  item('budget_too_low', 'Budget Too Low', true),
  item('in_finance', 'In Finance', true),
  item('pre_qualified', 'Pre-qualified', true),
  item('not_qualified', 'Not Qualified', true),
  item('bought_elsewhere', 'Bought Elsewhere', false),
  item('sold', 'Sold', false),
  item('only_sell', 'Only Sell', true),
  item('acquired', 'Acquired', false),
  item('appointment_booked', 'Appointment Booked', true),
];
