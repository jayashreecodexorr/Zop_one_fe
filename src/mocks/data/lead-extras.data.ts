import type { LeadCustomer, LeadDetail, LeadFormFields, LeadInquiry } from '@/modules/leads';
import { activityAt, december } from '../mock-utils';
import type { MockLead } from '../mocks.types';
import { APPRAISALS } from './appraisals.data';
import { interestIdOf } from './lead-labels.data';
import { NOTES } from './lead-notes.data';
import { quotesOf } from './quotes.data';

/** Michael asked three times; every other lead once, when it came in. */
const MICHAEL_INQUIRIES: LeadInquiry[] = [
  {
    id: 'inquiry-3',
    source_id: 'website',
    campaign_id: null,
    channel: 'email',
    inquiry_type: 'availability',
    vehicle: '2024 Hyundai Elantra',
    message: 'Is the Elantra still available? What would the payment be with $5,000 down?',
    received_at: december(8, '09:40'),
  },
  {
    id: 'inquiry-2',
    source_id: 'phone_up',
    campaign_id: null,
    channel: 'call',
    inquiry_type: 'trade',
    vehicle: '2023 Toyota Camry SE',
    message: 'Called to ask about the Camry and trade-in value of his Corolla.',
    received_at: december(5, '15:10'),
  },
  {
    id: 'inquiry-1',
    source_id: 'meta_ads',
    campaign_id: 'December Finance',
    channel: 'sms',
    inquiry_type: 'test_drive',
    vehicle: '2024 Honda Civic EX',
    message: 'Interested in the Civic. Can I book a test drive?',
    received_at: december(1, '11:00'),
  },
];

/** Added in this visit, newest first. */
export const ADDED_INQUIRIES = new Map<string, LeadInquiry[]>();

const firstInquiryOf = (lead: MockLead): LeadInquiry => ({
  id: `${lead.id}-inquiry`,
  source_id: lead.source_id,
  campaign_id: lead.campaign_id,
  channel: lead.source_id === 'phone_up' || lead.source_id === 'walk_in' ? 'call' : 'sms',
  inquiry_type: 'general',
  vehicle: lead.vehicles[0] ?? null,
  message: '',
  received_at: activityAt(lead),
});

export const inquiriesOf = (lead: MockLead): LeadInquiry[] => [
  ...(ADDED_INQUIRIES.get(lead.id) ?? []),
  ...(lead.id === 'lead-1' ? MICHAEL_INQUIRIES : [firstInquiryOf(lead)]),
];

/** Contact details changed in the demo, by customer id. */
export const CONTACTS = new Map<string, LeadCustomer>();

export const contactOf = (lead: MockLead): LeadCustomer => {
  const [firstName = '', ...rest] = lead.name.split(' ');
  return (
    CONTACTS.get(lead.id.replace('lead', 'customer')) ?? {
      first_name: firstName,
      last_name: rest.join(' '),
      phone: lead.phone || null,
      mobile: null,
      email: lead.email || null,
      preferred_channel: null,
      language_code: null,
      email_opt_out: false,
      sms_opt_out: false,
      row_version: 1,
    }
  );
};

const NO_FIELDS: LeadFormFields = {
  payment_frequency: 'monthly',
  max_biweekly_budget: null,
  has_trade: null,
  cosigner_available: null,
  store_visit_date: null,
  be_back_at: null,
  conversation_state: 'open',
  original_message: null,
  subsource_id: null,
  lead_type: 'retail',
  finance_advisor_id: null,
};

/** The other fields of the lead form, once they are changed. */
const FIELDS = new Map<string, LeadFormFields>();

export const fieldsOf = (lead: MockLead): LeadFormFields =>
  FIELDS.get(lead.id) ?? {
    ...NO_FIELDS,
    social_lead_id:
      lead.source_id === 'meta_ads' ? `00${lead.id.replace(/\D/g, '').padStart(13, '4821')}` : null,
    original_message: lead.id === 'lead-1' ? (MICHAEL_INQUIRIES.at(-1)?.message ?? null) : null,
  };

export const changeFields = (lead: MockLead, dto: Partial<LeadFormFields>): void => {
  const saved = fieldsOf(lead);
  const pick = <K extends keyof LeadFormFields>(key: K): LeadFormFields[K] =>
    dto[key] ?? saved[key];
  /** Null empties the field; a field that is not sent stays. */
  const optional = <K extends keyof LeadFormFields>(key: K): LeadFormFields[K] | undefined =>
    key in dto ? dto[key] : saved[key];
  FIELDS.set(lead.id, {
    ...saved,
    payment_frequency: pick('payment_frequency'),
    conversation_state: pick('conversation_state'),
    lead_type: optional('lead_type') ?? null,
    max_biweekly_budget: optional('max_biweekly_budget') ?? null,
    has_trade: optional('has_trade') ?? null,
    cosigner_available: optional('cosigner_available') ?? null,
    store_visit_date: optional('store_visit_date') ?? null,
    be_back_at: optional('be_back_at') ?? null,
    social_lead_id: optional('social_lead_id') ?? null,
    subsource_id: optional('subsource_id') ?? null,
    finance_advisor_id: optional('finance_advisor_id') ?? null,
  });
};

export const itemIdOf = (leadId: string, document: string): string => `${leadId}-item-${document}`;

/** What a real lead has and the seeded detail does not: customer, form fields and the counts. */
export const withExtras = (lead: MockLead, detail: LeadDetail): LeadDetail => ({
  ...detail,
  lead_number: lead.id.replace('lead-', '').padStart(5, '0'),
  customer: contactOf(lead),
  fields: fieldsOf(lead),
  checked_in_at: lead.is_in_showroom ? (lead.checked_in_at ?? null) : null,
  next_appointment: lead.appointment && {
    id: `${lead.id}-appointment`,
    appointment_type: /test drive/i.test(lead.appointment.purpose)
      ? 'test_drive'
      : 'showroom_visit',
    starts_at: lead.appointment.starts_at,
    ends_at: null,
    host: lead.owner,
  },

  vehicles: detail.vehicles.map((vehicle) => {
    const id = interestIdOf(lead.id, vehicle.name);
    return { ...vehicle, vehicle_interest_id: id, quotes_count: quotesOf(id).length };
  }),
  requested_items: detail.requested_items.map((item) => ({
    ...item,
    id: item.status === 'missing' ? null : itemIdOf(lead.id, item.document_type),
  })),
  tab_counts: {
    ...detail.tab_counts,
    inquiries: inquiriesOf(lead).length,
    appraisals: APPRAISALS.filter(({ lead_id: id }) => id === lead.id).length,
    notes: NOTES.filter(({ lead_id: id }) => id === lead.id).length,
  },
});
