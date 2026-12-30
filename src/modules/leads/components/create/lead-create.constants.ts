import type { FormRules, Rule } from '@/shared/types/form.types';
import { email, phone, required } from '@/shared/utils/validation';
import { amountOf, DEFAULT_FREQUENCY } from '../../lead-profile.constants';
import type { PaymentFrequency, ProfileAmountField } from '../../lead-profile.types';
import type { CreateLeadValues } from './lead-create.types';

export const VEHICLE_RESULTS_LIMIT = 6;

export const CREATE_LEAD_TEXT = {
  TITLE: 'Create lead',
  EDIT_TITLE: 'Edit lead',
  LOCKED: 'The customer of a demo lead cannot be changed.',
  CUSTOMER: 'Customer',
  FIRST_NAME: 'First name',
  LAST_NAME: 'Last name',
  PHONE: 'Phone',
  MOBILE: 'Mobile',
  PHONE_PREFIX: 'CA +1',
  PHONE_PLACEHOLDER: '(905) 555-0107',
  EMAIL: 'Email',
  EMAIL_PLACEHOLDER: 'name@example.com',
  PHONE_OR_EMAIL: 'Add a phone, a mobile or an email.',
  PREFERRED: 'Preferred contact',
  LANGUAGE: 'Preferred language',
  OPT_OUT: 'Marketing',
  EMAIL_OPT_OUT: 'No marketing emails',
  SMS_OPT_OUT: 'No marketing SMS',
  MORE: 'More details',
  STATUS: 'Status',
  LINKED: 'The lead is added to this customer',
  CHANGE: 'Change',
  DETAILS: 'Lead details',
  SOURCE: 'Source',
  SUBSOURCE: 'Subsource',
  CAMPAIGN: 'Campaign',
  OPTIONAL: 'Optional',
  TYPE: 'Lead type',
  PURCHASE: 'Purchase type',
  BUDGET: 'Budget and trade-in',
  BUDGET_FROM: 'Budget from',
  BUDGET_TO: 'Budget to',
  PAYMENT_GOAL: 'Payment goal',
  FREQUENCY: 'Payment frequency',
  DOWN_PAYMENT: 'Down payment',
  BIWEEKLY: 'Max bi-weekly budget',
  COSIGNER: 'Co-signer available',
  STORE_VISIT: 'Store visit date',
  CURRENCY: '$',
  TIMEFRAME: 'Timeframe',
  NOT_KNOWN: 'Not known',
  AMOUNT: 'Enter an amount from 0 to 10,000,000.',
  BUDGET_ORDER: 'Budget to must not be less than budget from.',
  HAS_TRADE: 'Has trade-in',
  TRADE_VEHICLE: 'Trade-in vehicle',
  TRADE_VEHICLE_PLACEHOLDER: '2019 Toyota Corolla LE',
  TRADE_VALUE: 'Estimated value',
  TRADE_PAYOFF: 'Payoff',
  VEHICLES: 'Vehicle of interest',
  SELECTED: 'selected',
  SEARCH_INVENTORY: 'Search inventory',
  SEARCH_PLACEHOLDER: 'Search inventory by stock number, VIN, year, make or model',
  SEARCHING: 'Searching…',
  NO_VEHICLES_FOUND: 'No vehicle in stock or in transit matches. Sold vehicles are not shown.',
  ADD: 'Add',
  ADDED: 'Added',
  ADD_ANOTHER: 'Add another vehicle',
  PRIMARY: 'Primary',
  MAKE_PRIMARY: 'Make primary',
  REMOVE: 'Remove',
  STOCK: 'Stock #',
  NOTES: 'Notes',
  NOTE_PLACEHOLDER: 'Anything the team should know',
  REQUIRED_HINT: 'Fields marked * are required.',
  CANCEL: 'Cancel',
  SAVE_AND_NEW: 'Save and new',
  CREATE: 'Create lead',
  IMPORT: 'Import leads',
  SAVED: 'Lead created.',
  ADDED_TO_CUSTOMER: 'Lead created for existing customer',
  UPDATED: 'Lead saved.',
  SAVE_CHANGES: 'Save changes',
} as const;

/** The amount fields of the Budget card, in their order. */
export const AMOUNT_FIELDS: readonly ProfileAmountField[] = [
  { key: 'budget_min', label: CREATE_LEAD_TEXT.BUDGET_FROM },
  { key: 'budget_max', label: CREATE_LEAD_TEXT.BUDGET_TO },
  { key: 'payment_goal', label: CREATE_LEAD_TEXT.PAYMENT_GOAL },
  { key: 'max_down_payment', label: CREATE_LEAD_TEXT.DOWN_PAYMENT },
];

export const GOAL_LABELS: Readonly<Record<PaymentFrequency, string>> = {
  weekly: 'Weekly payment goal',
  bi_weekly: 'Bi-weekly payment goal',
  monthly: 'Monthly payment goal',
};

export const EMPTY_LEAD: CreateLeadValues = {
  first_name: '',
  last_name: '',
  phone: '',
  mobile: '',
  email: '',
  preferred_channel: '',
  language_code: '',
  email_opt_out: '',
  sms_opt_out: '',
  status_code: 'not_contacted',
  location_id: '',
  source_id: 'walk_in',
  subsource_id: '',
  campaign_id: '',
  lead_type: 'retail',
  purchase_type: 'undecided',
  budget_min: '',
  budget_max: '',
  payment_goal: '',
  max_down_payment: '',
  timeframe: '',
  payment_frequency: DEFAULT_FREQUENCY,
  max_biweekly_budget: '',
  cosigner_available: '',
  store_visit_date: '',
  has_trade: '',
  tradeVehicle: '',
  tradeValue: '',
  tradePayoff: '',
  note: '',
};

/** The backend refuses more, to stop typing mistakes. */
const AMOUNT_MAX = 10_000_000;

/** An optional amount: empty, or a number from 0 to the limit. */
const amount: Rule = (value) => {
  if (!value.trim()) return undefined;
  const number = amountOf(value);
  return number === null || number < 0 || number > AMOUNT_MAX ? CREATE_LEAD_TEXT.AMOUNT : undefined;
};

/** A phone, a mobile or an email is enough; each one is checked only when it is filled in. */
export const CREATE_LEAD_RULES: FormRules<CreateLeadValues> = {
  first_name: required,
  phone: (value, values) => {
    if (value.trim()) return phone(value);
    return values.mobile.trim() || values.email.trim()
      ? undefined
      : CREATE_LEAD_TEXT.PHONE_OR_EMAIL;
  },
  mobile: (value) => (value.trim() ? phone(value) : undefined),
  email: (value) => (value.trim() ? email(value) : undefined),
  budget_min: amount,
  budget_max: (value, { budget_min: budgetMin }) => {
    const min = amountOf(budgetMin);
    const max = amountOf(value);
    const isReversed = min !== null && max !== null && min > max;
    return amount(value) ?? (isReversed ? CREATE_LEAD_TEXT.BUDGET_ORDER : undefined);
  },
  payment_goal: amount,
  max_down_payment: amount,
  max_biweekly_budget: amount,
  // The amounts need the vehicle they are for
  tradeVehicle: (value, { has_trade: hasTrade, tradeValue, tradePayoff }) =>
    hasTrade === 'yes' && (tradeValue.trim() || tradePayoff.trim()) ? required(value) : undefined,
  tradeValue: amount,
  tradePayoff: amount,
};
