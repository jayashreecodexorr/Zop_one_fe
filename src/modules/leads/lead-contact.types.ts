/** How the customer wants to be reached. */
export type PreferredChannel = 'email' | 'sms' | 'phone' | 'whatsapp' | 'no_preference';
/** Answers of the customer that can stay open. */
export type YesNo = 'yes' | 'no' | 'undecided';

/** The contact details of a customer; empty ones are null. */
interface CustomerContact {
  first_name: string;
  last_name: string;
  phone: string | null;
  mobile: string | null;
  email: string | null;
  preferred_channel: PreferredChannel | null;
  /** For example en, fr or pa. */
  language_code: string | null;
  /** True stops marketing by email or SMS on every lead of the customer. */
  email_opt_out: boolean;
  sms_opt_out: boolean;
  /** Sent back with a change: a customer changed meanwhile by someone else is not overwritten. */
  row_version: number;
}

/** The customer in GET /leads/:id. */
export type LeadCustomer = CustomerContact;

/** PATCH /customers/:id. */
export interface UpdateCustomerArgs {
  id: string;
  body: CustomerContact;
}
