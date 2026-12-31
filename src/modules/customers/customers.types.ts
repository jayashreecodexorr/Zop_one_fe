import type { JourneyStage, LeadSource, LeadStatus, PreferredChannel } from '@/modules/leads';
import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';
import type { UserSummary } from '@/shared/types/user.types';

/** One person, stored once per tenant; every buying intent of the person is a lead. */
export interface Customer {
  id: string;
  name: string;
  first_name: string;
  last_name: string;
  phone: string;
  mobile: string;
  email: string;
  preferred_channel: PreferredChannel | null;
  language_code: string | null;
  /** True stops marketing on every lead of the customer. */
  email_opt_out: boolean;
  sms_opt_out: boolean;
  row_version: number;
  leads_count: number;
  open_leads_count: number;
  last_activity_at: string;
  created_at: string;
}

/** The quick filters above the list; new_this_month is by createdAt. */
export type CustomerFilter = 'all' | 'open_lead' | 'no_open_lead' | 'new_this_month';
export type CustomerSort = 'last_activity' | 'name' | 'since';

/** Response of GET /customers; counts are of the whole dealership, for the chips. */
export interface CustomerList extends PaginatedList<Customer> {
  counts: Record<CustomerFilter, number>;
}

/** Searching is done by the header search, so the list has no search. */
export interface CustomerListArgs extends PageArgs {
  filter: CustomerFilter;
  /** last_activity and since are newest first, name is A to Z. */
  sort: CustomerSort;
}

/** One lead of the customer, on the customer page. */
interface CustomerLead {
  id: string;
  status_code: LeadStatus;
  journey_stage: JourneyStage;
  source_id: LeadSource;
  /** The primary vehicle; null when none was named. */
  vehicle: string | null;
  owner: UserSummary | null;
  created_at: string;
}

/** Response of GET /customers/:id: the person and every lead of them, newest first. */
export interface CustomerDetail extends Customer {
  leads: CustomerLead[];
}

export interface CustomerTableProps {
  customers: Customer[];
}

/** The text fields of the edit dialog. */
export interface CustomerForm {
  first_name: string;
  last_name: string;
  phone: string;
  mobile: string;
  email: string;
}

export interface CustomerDialogProps {
  customer: Customer;
  onClose: () => void;
}

export interface CustomerDetailPageProps {
  id: string;
}
