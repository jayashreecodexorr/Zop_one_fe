import type { LeadOption, LeadOptions } from '@/modules/leads';
import { COUNTRIES } from './countries.data';
import { DEMO_STEPS } from './journey.data';
import { DOCUMENTS } from './lead-labels.data';
import { INVENTORY } from './vehicles.data';

/** "price_too_high" reads as "Price too high"; `names` has the ones that do not. */
const list = <T extends string>(
  codes: readonly T[],
  names: Readonly<Partial<Record<string, string>>> = {},
): LeadOption<T>[] =>
  codes.map((code) => {
    const text = code.replaceAll('_', ' ');
    return { code, label: names[code] ?? `${text.charAt(0).toUpperCase()}${text.slice(1)}` };
  });

const CAMPAIGN = 'December Finance';

const slugOf = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const unique = (options: LeadOption[]): LeadOption[] => [
  ...new Map(options.map((option) => [option.code, option])).values(),
];

/** GET /leads/options of the static demo: the same lists as a new dealership of the backend. */
export const LEAD_OPTIONS: LeadOptions = {
  lead_subsource: [
    { code: 'lead_form', label: 'Lead form', parent_code: 'meta_ads' },
    { code: 'landing_page', label: 'Landing page', parent_code: 'website' },
  ],
  campaign: [{ code: CAMPAIGN, label: CAMPAIGN, parent_code: 'meta_ads' }],
  document_type: Object.entries(DOCUMENTS).map(([code, label]) => ({ code, label })),
  vehicle_make: unique(INVENTORY.map(({ make }) => ({ code: slugOf(make), label: make }))),
  vehicle_model: unique(
    INVENTORY.map(({ make, model }) => ({
      code: slugOf(`${make} ${model}`),
      label: model,
      parent_code: slugOf(make),
    })),
  ),
  journey_stage: DEMO_STEPS.map(({ code, label }) => ({ code, label })),
  lead_source: list(
    [
      'website',
      'meta_ads',
      'google_ads',
      'autotrader',
      'cargurus',
      'referral',
      'walk_in',
      'phone_up',
      'whatsapp',
      'instagram',
      'facebook',
      'email',
      'text_message',
      'other',
    ],
    {
      whatsapp: 'WhatsApp',
      meta_ads: 'Meta Ads',
      google_ads: 'Google Ads',
      autotrader: 'AutoTrader',
      cargurus: 'CarGurus',
      walk_in: 'Walk-in',
      phone_up: 'Phone',
    },
  ),
  inquiry_type: list(
    ['availability', 'price', 'finance', 'trade', 'only_sell', 'test_drive', 'general'],
    { trade: 'Trade-in', only_sell: 'Sell only' },
  ),
  lost_reason: list([
    'bought_elsewhere',
    'price_too_high',
    'not_interested_anymore',
    'no_response',
    'other',
  ]),
  junk_reason: list(['spam', 'wrong_number_or_email', 'test_lead', 'duplicate']),
  vehicle_feature: list(['leather', 'sunroof', 'navigation', 'winter_tires', 'tow_package']),
  product: list(['extended-warranty-5-year', 'gap-cover', 'rust-shield'], {
    'extended-warranty-5-year': 'Extended warranty 5 years',
    'gap-cover': 'GAP cover',
    'rust-shield': 'Rust shield',
  }),
  lead_type: list(['retail', 'wholesale', 'only_sell', 'other'], { only_sell: 'Only Sell' }),
  purchase_type: list(['cash', 'finance', 'undecided']),
  timeframe: list(
    ['today', 'this_week', 'this_month', 'one_to_three_months', 'later', 'undecided'],
    { one_to_three_months: '1-3 months' },
  ),
  payment_frequency: list(['weekly', 'bi_weekly', 'monthly'], {
    weekly: 'per week',
    bi_weekly: 'every 2 weeks',
    monthly: 'per month',
  }),
  vehicle_status: list([
    'interested',
    'shortlisted',
    'test_drive_booked',
    'test_driven',
    'quoted',
    'not_interested',
    'vehicle_unavailable',
    'purchased',
  ]),
  interest_level: list(['low', 'medium', 'high']),
  credit_status: list(
    [
      'draft',
      'requested',
      'received',
      'in_review',
      'missing_information',
      'pre_qualified',
      'submitted',
      'conditional',
      'approved',
      'declined',
      'withdrawn',
      'expired',
    ],
    { pre_qualified: 'Pre-qualified' },
  ),
  credit_condition: list(
    ['down_payment', 'proof_of_income', 'job_letter', 'statements', 'co_signer', 'other'],
    { co_signer: 'Co-signer' },
  ),
  co_applicant_role: list(['co_applicant', 'co_signer'], {
    co_applicant: 'Co-applicant',
    co_signer: 'Co-signer',
  }),
  relationship: list(['spouse', 'partner', 'parent', 'child', 'sibling', 'friend', 'other']),
  marital_status: list(
    ['single', 'married', 'common_law', 'separated', 'divorced', 'widowed', 'other'],
    { common_law: 'Common-law' },
  ),
  housing_status: list(['rent', 'own', 'mortgage', 'live_with_family', 'other']),
  employment_type: list(
    [
      'full_time',
      'part_time',
      'contract',
      'seasonal',
      'self_employed',
      'retired',
      'unemployed',
      'other',
    ],
    { full_time: 'Full-time', part_time: 'Part-time', self_employed: 'Self-employed' },
  ),
  employment_period: list(['current', 'previous']),
  province: list(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'], {
    AB: 'Alberta',
    BC: 'British Columbia',
    MB: 'Manitoba',
    NB: 'New Brunswick',
    NL: 'Newfoundland and Labrador',
    NS: 'Nova Scotia',
    NT: 'Northwest Territories',
    NU: 'Nunavut',
    ON: 'Ontario',
    PE: 'Prince Edward Island',
    QC: 'Quebec',
    SK: 'Saskatchewan',
    YT: 'Yukon',
  }),
  country: COUNTRIES,
  residency_status: list(['citizen', 'permanent_resident', 'work_permit', 'study_permit', 'other']),
  pay_frequency: list(['weekly', 'bi_weekly', 'semi_monthly', 'monthly', 'annual', 'irregular'], {
    bi_weekly: 'Bi-weekly',
    semi_monthly: 'Semi-monthly',
  }),
  income_verification: list(['unverified', 'pending', 'verified', 'unable_to_verify']),
  paystubs_available: list(['yes', 'no', 'unknown']),
  consent_status: list(['not_requested', 'requested', 'granted', 'declined', 'revoked']),
  credit_rating: list(['excellent', 'good', 'fair', 'poor', 'unrated']),
  credit_file_category: list(
    [
      'consent_evidence',
      'credit_reports',
      'income_proof',
      'job_letters',
      'bank_statements',
      'other_files',
    ],
    {
      credit_reports: 'Credit report',
      income_proof: 'Proof of income',
      job_letters: 'Job letter',
      other_files: 'Other supporting file',
    },
  ),
  appraisal_status: list(
    [
      'new_request',
      'contacted',
      'appraised',
      'offer_given',
      'negotiating',
      'accepted',
      'lost_price_low',
      'lost_sold_elsewhere',
      'no_response',
    ],
    {
      new_request: 'New Request',
      offer_given: 'Offer Given',
      lost_price_low: 'Lost (Price Low)',
      lost_sold_elsewhere: 'Lost (Sold elsewhere)',
      no_response: 'No Response',
    },
  ),
  appraisal_type: list(['trade', 'only_sell'], { trade: 'Trade-in', only_sell: 'Only Sell' }),
  transmission: list(
    ['automatic', 'manual', 'cvt', 'dual_clutch', 'single_speed', 'other', 'unknown'],
    { cvt: 'CVT', dual_clutch: 'Dual-clutch', single_speed: 'Single-speed' },
  ),
  drivetrain: list(['fwd', 'rwd', 'awd', '4wd', 'other', 'unknown'], {
    fwd: 'FWD',
    rwd: 'RWD',
    awd: 'AWD',
    '4wd': '4WD',
  }),
  fuel_type: list(
    ['gasoline', 'diesel', 'hybrid', 'plug_in_hybrid', 'electric', 'other', 'unknown'],
    { plug_in_hybrid: 'Plug-in hybrid' },
  ),
  vehicle_condition: list(['excellent', 'good', 'fair', 'poor', 'uninspected']),
  accident_history: list(['unknown', 'none_reported', 'reported', 'multiple_reported'], {
    reported: 'Accident reported',
    multiple_reported: 'Multiple accidents reported',
  }),
  ownership_status: list(['owned_outright', 'financed', 'leased', 'other', 'unknown']),
  offer_stage: list(['initial', 'revised', 'final'], {
    initial: 'Initial offer',
    revised: 'Revised offer',
    final: 'Final offer',
  }),
  offer_response: list(['pending', 'countered', 'accepted', 'declined', 'no_response']),
  yes_no: list(['yes', 'no', 'undecided']),
  preferred_channel: list(['email', 'sms', 'phone', 'whatsapp', 'no_preference'], {
    sms: 'SMS',
    whatsapp: 'WhatsApp',
  }),
  language: list(['en', 'fr', 'pa'], { en: 'English', fr: 'French', pa: 'Punjabi' }),
  task_type: list(
    ['call', 'sms', 'email', 'follow_up', 'collect_documents', 'reschedule', 'other'],
    { sms: 'SMS' },
  ),
  appointment_type: list([
    'showroom_visit',
    'test_drive',
    'appraisal',
    'finance',
    'delivery',
    'other',
  ]),
  requested_item_status: list(['requested', 'received', 'verified', 'rejected', 'waived']),
  body_style: list(
    ['sedan', 'coupe', 'hatchback', 'suv', 'truck', 'van', 'wagon', 'convertible', 'other'],
    { suv: 'SUV' },
  ),
  availability: list(['in_stock', 'in_transit', 'reserved', 'sold', 'unavailable']),
  lien_status: list(['pending', 'verified', 'disputed', 'no_lien']),
  photo_view: list([
    'front',
    'driver_side',
    'passenger_side',
    'back',
    'dash',
    'interior',
    'damage',
  ]),
  receipt_kind: list(['deposit', 'down_payment', 'refund']),
  receipt_status: list(['pending', 'verified', 'voided']),
  product_category: list(
    [
      'basic_safety',
      'essential_package',
      'extended_warranty',
      'gap',
      'anti_theft',
      'rust_protection',
      'tire_protection',
    ],
    { gap: 'GAP', anti_theft: 'Anti-theft' },
  ),
  tax_code: list(['taxable', 'exempt']),
  terms_source: list(['estimate', 'lender_decision']),
  installment_frequency: list(['weekly', 'bi_weekly', 'semi_monthly', 'monthly'], {
    bi_weekly: 'Bi-weekly',
    semi_monthly: 'Semi-monthly',
  }),
};
