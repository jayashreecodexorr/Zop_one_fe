/**
 * The colour of every status, as the field dictionary gives it. The colour values are in
 * src/app/globals.css (`--color-status-…`); the name of the status always stands beside its dot.
 */
const NO_COLOUR = 'bg-status-grey';

const LEAD_STATUS_DOTS: Readonly<Record<string, string>> = {
  not_contacted: 'bg-status-yellow',
  follow_up_required: 'bg-status-violet',
  returning_later: 'bg-status-indigo',
  attempted_1: 'bg-status-pale-blue',
  attempted_2: 'bg-status-sky',
  attempted_3: 'bg-status-blue',
  attempted_4: 'bg-status-teal',
  working: 'bg-status-light-green',
  junk_lead: 'bg-status-red',
  vehicle_not_available: 'bg-status-yellow',
  budget_too_low: 'bg-status-yellow',
  in_finance: 'bg-status-green',
  pre_qualified: 'bg-status-green',
  not_qualified: 'bg-status-red',
  bought_elsewhere: 'bg-status-red',
  sold: 'bg-status-grey',
  only_sell: 'bg-status-pink',
  acquired: 'bg-status-grey',
  appointment_booked: 'bg-status-green',
};

const APPRAISAL_STATUS_DOTS: Readonly<Record<string, string>> = {
  new_request: 'bg-status-grey',
  contacted: 'bg-status-yellow',
  appraised: 'bg-status-yellow',
  offer_given: 'bg-status-yellow',
  negotiating: 'bg-status-yellow',
  accepted: 'bg-status-green',
  lost_price_low: 'bg-status-red',
  lost_sold_elsewhere: 'bg-status-red',
  no_response: 'bg-status-red',
};

export const leadDotOf = (status: string): string => LEAD_STATUS_DOTS[status] ?? NO_COLOUR;

export const appraisalDotOf = (status: string): string =>
  APPRAISAL_STATUS_DOTS[status] ?? NO_COLOUR;
