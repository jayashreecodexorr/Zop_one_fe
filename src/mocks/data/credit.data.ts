import type {
  CreditApplicant,
  CreditApplication,
  DownPaymentStatus,
  Lender,
} from '@/modules/credit';
import type { MockLead } from '../mocks.types';
import type { MockSecrets } from '../static.types';
import { downPaymentOf } from './receipts.data';
import { USERS } from './users.data';

export const LENDERS: Lender[] = [
  { id: 'lender-td', name: 'TD Auto Finance' },
  { id: 'lender-rbc', name: 'RBC Auto Finance' },
  { id: 'lender-scotia', name: 'Scotiabank Auto' },
  { id: 'lender-honda', name: 'Honda Financial Services' },
];

/** The last four characters, the rest hidden. */
export const maskOf = (value: string | undefined, group: string, shown: number): string | null =>
  value ? `${group} ${group} ${value.replace(/\D/g, '').slice(-shown)}` : null;

/** Page 13 of the dictionary: the first rule that matches wins. */
const downPaymentStatusOf = (required: number | null, received: number): DownPaymentStatus => {
  if (required === null) return 'unknown';
  if (required === 0) return 'not_required';
  if (received <= 0) return 'pending';
  return received < required ? 'partial' : 'complete';
};

/** Works out the totals and the down payment, as the backend does on every save. */
export const withTotals = (saved: CreditApplication): CreditApplication => {
  const application = { ...saved, down_payment_received: downPaymentOf(saved.lead_id) };
  return {
    ...application,
    applicants: application.applicants.map((applicant) => ({
      ...applicant,
      total_monthly_income:
        applicant.gross_monthly_income === null
          ? null
          : applicant.gross_monthly_income + (applicant.other_monthly_income ?? 0),
    })),
    down_payment_status: downPaymentStatusOf(
      application.down_payment_required,
      application.down_payment_received,
    ),
    down_payment_outstanding:
      application.down_payment_required === null
        ? null
        : Math.max(0, application.down_payment_required - application.down_payment_received),
  };
};

/** Full values by applicant id; the application only carries masks. */
export const SECRETS = new Map<string, MockSecrets>([
  ['applicant-michael', { licence_number: 'S5521-48810-61234', sin: '046 454 123' }],
]);

const MICHAEL: CreditApplicant = {
  id: 'applicant-michael',
  role: 'primary',
  relationship: null,
  customer_id: null,
  first_name: 'Michael',
  middle_name: null,
  last_name: 'Smith',
  date_of_birth: '1984-04-15',
  marital_status: 'married',
  licence_number: maskOf(SECRETS.get('applicant-michael')?.licence_number, '••••', 4),
  licence_province: 'ON',
  licence_expiry: '2030-04-15',
  sin: maskOf(SECRETS.get('applicant-michael')?.sin, '•••', 3),
  addresses: [
    {
      id: 'address-1',
      address_type: 'current_home',
      street_address: '123 Main St',
      unit_number: null,
      city: 'Brampton',
      province: 'ON',
      postal_code: 'L6P 1A2',
      duration_months: 40,
      housing_status: 'rent',
      landlord_name: null,
      monthly_housing_payment: 2250,
    },
    {
      id: 'address-2',
      address_type: 'previous_home',
      street_address: '55 Castleview Dr',
      unit_number: null,
      city: 'Mississauga',
      province: 'ON',
      postal_code: 'L5M 4H6',
      duration_months: 24,
    },
  ],
  employment: [
    {
      id: 'job-1',
      period: 'current',
      employer_name: 'ABC Construction',
      occupation: 'Project Manager',
      employment_type: 'full_time',
      duration_months: 60,
      employer_phone: '(905) 555-2100',
    },
    {
      id: 'job-2',
      period: 'previous',
      employer_name: 'XYZ Builders',
      occupation: 'Estimator',
      employment_type: 'full_time',
      duration_months: 24,
      employer_phone: null,
    },
  ],
  gross_monthly_income: 9500,
  pay_frequency: 'bi_weekly',
  other_monthly_income: 1000,
  other_income_description: 'Rental income',
  total_monthly_income: null,
  income_verification: 'verified',
};

/** Credit applications by lead id; Michael's matches the client's screenshots. */
export const CREDIT_APPLICATIONS = new Map<string, CreditApplication>([
  [
    'lead-1',
    withTotals({
      id: 'credit-1',
      lead_id: 'lead-1',
      can_see_details: true,
      status: 'approved',
      application_date: '2026-12-15',
      updated_at: '2026-12-18T14:20',
      updated_by: USERS.sam.name,
      applicants: [MICHAEL],
      lender_id: 'lender-td',
      lender_name: 'TD Auto Finance',
      decision_date: '2026-12-18',
      approved_amount: 32000,
      interest_rate_pct: 8.99,
      term_months: 72,
      estimated_payment: 353.89,
      payment_frequency: 'monthly',
      conditions: [],
      decision_notes: null,
      approval_expiry: '2027-01-17',
      down_payment_required: 5000,
      down_payment_received: 5000,
      down_payment_status: 'unknown',
      down_payment_outstanding: null,
      documents: [
        { name: 'Proof of income – Paystubs.pdf', size: 1_258_291 },
        { name: 'Job letter.pdf', size: 460_800 },
        { name: 'Bank statements (3 months).pdf', size: 2_936_013 },
      ].map(({ name, size }, index) => ({
        id: `doc-${index + 1}`,
        name,
        size,
        uploaded_by: USERS.sam.name,
        uploaded_at: '2026-12-16T10:05',
        url: null,
      })),
      notes: [
        {
          id: 'finance-note-1',
          body: 'TD approved the application. The full $5,000 down payment was received.',
          author: USERS.sam.name,
          at: '2026-12-18T14:20',
        },
      ],
    }),
  ],
]);

/** A primary applicant with only a name. */
export const blankApplicant = (firstName: string, lastName: string): CreditApplicant => ({
  id: crypto.randomUUID(),
  role: 'primary',
  relationship: null,
  customer_id: null,
  first_name: firstName,
  middle_name: null,
  last_name: lastName,
  date_of_birth: null,
  marital_status: null,
  licence_number: null,
  licence_province: null,
  licence_expiry: null,
  sin: null,
  addresses: [],
  employment: [],
  gross_monthly_income: null,
  pay_frequency: null,
  other_monthly_income: null,
  other_income_description: null,
  total_monthly_income: null,
  income_verification: 'unverified',
});

/** A new Draft with the lead's customer as the primary applicant. */
export const draftOf = (lead: MockLead, by: string, at: string): CreditApplication => {
  const [firstName = '', ...rest] = lead.name.split(' ');
  return withTotals({
    id: crypto.randomUUID(),
    lead_id: lead.id,
    status: 'draft',
    application_date: null,
    updated_at: at,
    updated_by: by,
    applicants: [blankApplicant(firstName, rest.join(' '))],
    lender_id: null,
    lender_name: null,
    decision_date: null,
    approved_amount: null,
    interest_rate_pct: null,
    term_months: null,
    estimated_payment: null,
    payment_frequency: null,
    conditions: [],
    decision_notes: null,
    approval_expiry: null,
    down_payment_required: null,
    down_payment_received: 0,
    down_payment_status: 'unknown',
    down_payment_outstanding: null,
    documents: [],
    notes: [],
    can_see_details: true,
  });
};
