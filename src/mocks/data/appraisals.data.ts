import type { Appraisal, PhotoView } from '@/modules/appraisals';
import { USERS } from './users.data';

const VIEWS: readonly PhotoView[] = [
  'front',
  'driver_side',
  'passenger_side',
  'back',
  'dash',
  'interior',
  'damage',
];
const PHOTOS = VIEWS.map((view, position) => ({
  id: `appraisal-photo-${position + 1}`,
  view_code: view,
  position,
  url: '/vehicles/placeholder.svg',
}));

/** The computed fields of page 19: accepted value, total payoff and net equity. */
export const withAppraisalTotals = (appraisal: Appraisal): Appraisal => {
  const accepted = appraisal.offers.find(({ response }) => response === 'accepted');
  const unresolved = appraisal.liens.some(
    ({ verification_status: status, payoff_amount: payoff }) =>
      status === 'pending' || status === 'disputed' || (status === 'verified' && payoff === null),
  );
  const totalPayoff = unresolved
    ? null
    : appraisal.liens.reduce((sum, { payoff_amount: payoff }) => sum + (payoff ?? 0), 0);
  const acceptedValue = accepted?.amount ?? null;
  return {
    ...appraisal,
    accepted_value: acceptedValue,
    total_payoff: totalPayoff,
    net_equity: acceptedValue === null || totalPayoff === null ? null : acceptedValue - totalPayoff,
  };
};

/** A new appraisal of a lead, before anything is filled in. */
export const blankAppraisal = (leadId: string, reference: string): Appraisal => ({
  // Not a bare UUID: those ids go to the real backend
  id: `appraisal-${crypto.randomUUID()}`,
  reference,
  lead_id: leadId,
  customer_id: leadId.replace('lead', 'customer'),
  source_id: null,
  status_code: 'new_request',
  type_code: 'trade',
  appraisal_date: null,
  appraiser_id: null,
  appraiser_name: null,
  vin: null,
  year: null,
  make: null,
  model: null,
  trim: null,
  odometer_km: null,
  transmission: null,
  drivetrain: null,
  seats: null,
  fuel_type: null,
  exterior_colour: null,
  interior_colour: null,
  key_count: null,
  feature_ids: [],
  mechanical_condition: null,
  interior_condition: null,
  exterior_condition: null,
  tire_condition: null,
  brake_condition: null,
  warning_lights: null,
  painted_repaired: null,
  accident_history: null,
  recon_items: null,
  carfax_report: null,
  recon_estimate: null,
  expected_price: null,
  market_low: null,
  market_high: null,
  wholesale_value: null,
  retail_potential: null,
  approved_value: null,
  photos: [],
  photo_items: [],
  liens: [],
  inspection_url: null,
  accepted_value: null,
  total_payoff: null,
  net_equity: null,
  offers: [],
  documents: [],
  notes: [],
});

/** Michael's Corolla, traded in towards the Civic. */
export const APPRAISALS: Appraisal[] = [
  withAppraisalTotals({
    ...blankAppraisal('lead-1', 'AP-1042'),
    id: 'appraisal-1042',
    status_code: 'accepted',
    appraisal_date: '2026-12-18',
    appraiser_id: USERS.devin.id,
    appraiser_name: USERS.devin.name,
    vin: '2T1BURHE5KC123456',
    year: 2019,
    make: 'Toyota',
    model: 'Corolla',
    trim: 'LE',
    odometer_km: 126_450,
    transmission: 'automatic',
    drivetrain: 'fwd',
    seats: 5,
    fuel_type: 'gasoline',
    exterior_colour: 'White',
    interior_colour: 'Black',
    key_count: 2,
    feature_ids: ['winter_tires'],
    mechanical_condition: 'good',
    interior_condition: 'good',
    exterior_condition: 'fair',
    tire_condition: 'good',
    brake_condition: 'Good',
    warning_lights: 'None',
    painted_repaired: 'Rear bumper repainted',
    accident_history: 'none_reported',
    recon_items: 'Detailing, two tires',
    recon_estimate: 600,
    expected_price: 15_000,
    market_low: 13_000,
    market_high: 15_500,
    wholesale_value: 14_000,
    retail_potential: 17_995,
    approved_value: 13_800,
    photos: PHOTOS.map(({ url }) => url),
    photo_items: PHOTOS,
    liens: [
      {
        id: 'lien-1',
        registered_owner: 'Michael Smith',
        loan_balance: 8150,
        payoff_statement_id: 'appraisal-doc-2',
        is_payoff_expired: false,
        ownership_status: 'financed',
        lender_name: 'RBC',
        payoff_amount: 8200,
        payoff_valid_until: '2027-12-31',
        verification_status: 'verified',
      },
    ],
    inspection_url: '#inspection',
    carfax_report: 'https://www.carfax.ca/',
    offers: [
      {
        id: 'offer-1',
        stage: 'initial',
        amount: 12_500,
        expires_on: '2026-12-24',
        response: 'countered',
        comments: 'Customer asked for more.',
        offered_by: USERS.devin.name,
        offered_at: '2026-12-18T11:00',
      },
      {
        id: 'offer-2',
        stage: 'revised',
        amount: 13_500,
        expires_on: '2026-12-31',
        response: 'accepted',
        comments: null,
        offered_by: USERS.devin.name,
        offered_at: '2026-12-18T15:30',
      },
    ],
    documents: [
      { name: 'Vehicle ownership.pdf', size: 312_000, category: 'vehicle_ownership' },
      { name: 'Lien payoff statement.pdf', size: 184_000, category: 'lien_payoff_statement' },
      { name: 'CARFAX report.pdf', size: 1_150_000, category: 'carfax_report' },
      { name: 'Inspection report.pdf', size: 860_000, category: 'inspection_report' },
    ].map(({ name, size, category }, index) => ({
      id: `appraisal-doc-${index + 1}`,
      name,
      size,
      category,
      uploaded_by: USERS.devin.name,
      uploaded_at: '2026-12-18T12:00',
      url: null,
    })),
    notes: [
      {
        id: 'appraisal-note-1',
        body: 'Michael accepted $13,500 for the Corolla. Apply $5,300 in equity to the Civic worksheet.',
        author: USERS.devin.name,
        at: '2026-12-18T15:45',
      },
    ],
  }),
];
