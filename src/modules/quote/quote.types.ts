import type { LeadDetail } from '@/modules/leads';
import type {
  InstallmentFrequency,
  InterestVehicle,
  Worksheet,
  WorksheetStatus,
} from '@/modules/vehicle-interest';

export type ProductCategory =
  | 'basic_safety'
  | 'essential_package'
  | 'extended_warranty'
  | 'gap'
  | 'anti_theft'
  | 'rust_protection'
  | 'tire_protection';
export type TaxCode = 'taxable' | 'exempt';
export type TermsSource = 'estimate' | 'lender_decision';
export type WorksheetPurchase = 'cash' | 'finance';
export type ChargeType = 'product' | 'other_fees';

/** One product or fee of a version. */
interface QuoteLine {
  charge_type: ChargeType;
  /** Required for a product. */
  category: ProductCategory | null;
  /** A code of the dealership's list of products; null for a fee. */
  product_id: string | null;
  label: string;
  /** Only selected lines count in the totals; they need an amount and a tax code. */
  is_selected: boolean;
  amount: number | null;
  tax_code: TaxCode | null;
}

/** One way to pay the loan back. */
interface OptionTerms {
  lender_id: string | null;
  terms_source: TermsSource;
  rate_percent: number;
  term_months: number;
  frequency: InstallmentFrequency;
}

interface QuoteOption extends OptionTerms {
  id: string;
  is_selected: boolean;
  payment_count: number;
  payment_amount: number;
  /** The last one, with the cents that rounding left. */
  final_payment: number;
  /** Every payment, the last one once. */
  total_payments: number;
  /** Null when it cannot be worked out. */
  borrowing_cost: number | null;
}

/**
 * GET /vehicle-interests/:id/worksheets: every version, the newest first. All totals are worked out by
 * the backend; a null amount waits for a verified payoff, or does not exist for this purchase type.
 */
export interface QuoteVersion extends Omit<Worksheet, 'lines'> {
  worksheet_id: string;
  vehicle_interest_id: string;
  /** Only the latest version can be revised. */
  latest_version_id: string | null;
  /** Set once the deal is made; nothing changes after that. */
  deal_id: string | null;
  row_version: number;
  purchase_type: WorksheetPurchase;
  advertised_price: number;
  selling_price: number;
  appraisal_id: string | null;
  trade_value: number | null;
  payoff_amount: number | null;
  tax_profile_id: string | null;
  tax_rate_percent: number | null;
  licensing: number;
  down_payment: number;
  expires_on: string | null;
  is_expired: boolean;
  lines: QuoteLine[];
  options: QuoteOption[];
  discount: number;
  subtotal: number;
  tax_total: number;
  trade_tax_credit: number;
  purchase_total: number;
  trade_equity: number | null;
  net_price: number | null;
  amount_financed: number | null;
  deposit_received: number;
  balance_due: number | null;
  approved_by: string | null;
  approved_at: string | null;
  /** The application of the lead, for a finance quote. */
  credit_application_id: string | null;
  presented_at: string | null;
  responded_at: string | null;
  response_notes: string | null;
}

/** Body of PATCH /worksheet-versions/:id; the lists replace the saved ones. */
export interface QuoteDto {
  purchase_type: WorksheetPurchase;
  selling_price: number;
  appraisal_id: string | null;
  tax_profile_id: string | null;
  licensing: number;
  down_payment: number;
  expires_on: string | null;
  lines: QuoteLine[];
  options: OptionTerms[];
  /** Place of the chosen option, from 0. */
  selected_option: number | null;
}

export interface UpdateQuoteArgs {
  id: string;
  body: QuoteDto & { row_version: number };
}

export interface QuoteStatusArgs {
  id: string;
  status: WorksheetStatus;
  response_notes?: string;
}

/** GET /tax-profiles: the active taxes of the dealership. */
export interface TaxProfile {
  id: string;
  name: string;
  rate_percent: number;
  /** The tax is paid on the price less the trade-in. */
  has_trade_credit: boolean;
  is_active: boolean;
}

export type TaxProfileDto = Pick<TaxProfile, 'name' | 'rate_percent' | 'has_trade_credit'>;

/** A line while it is typed. */
export interface LineForm extends Omit<QuoteLine, 'amount' | 'category' | 'tax_code'> {
  category: ProductCategory | '';
  amount: string;
  tax_code: TaxCode;
}

export interface OptionForm {
  lender_id: string;
  terms_source: TermsSource;
  rate_percent: string;
  term_months: string;
  frequency: InstallmentFrequency;
}

/** The whole worksheet while it is typed; amounts are text. */
export interface QuoteForm {
  purchase_type: WorksheetPurchase;
  selling_price: string;
  appraisal_id: string;
  tax_profile_id: string;
  licensing: string;
  down_payment: string;
  expires_on: string;
  lines: LineForm[];
  options: OptionForm[];
  selected_option: number | null;
}

export interface QuotePageProps {
  leadId: string;
  /** The primary vehicle when missing. */
  vehicleId?: string | undefined;
  /** The newest version when missing. */
  versionId?: string | undefined;
}

export interface QuoteWorkspaceProps {
  leadId: string;
  vehicles: readonly InterestVehicle[];
  vehicle: InterestVehicle;
  versionId: string | undefined;
}

export interface QuoteEditorProps {
  lead: LeadDetail | undefined;
  leadId: string;
  vehicle: InterestVehicle;
  version: QuoteVersion;
}

export interface QuoteSectionProps {
  form: QuoteForm;
  onChange: (patch: Partial<QuoteForm>) => void;
}

export interface FinanceSectionProps extends QuoteSectionProps {
  leadId: string;
  version: QuoteVersion;
  /** Unsaved changes: the saved payments no longer fit. */
  isDirty: boolean;
}

export interface TradeSectionProps extends QuoteSectionProps {
  version: QuoteVersion;
  isDirty: boolean;
  leadId: string;
}

export interface LineRowProps {
  line: LineForm;
  onChange: (patch: Partial<LineForm>) => void;
  onRemove: () => void;
}

export interface OptionRowProps {
  option: OptionForm;
  /** The saved option with its payments; missing until it is saved. */
  saved: QuoteOption | undefined;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<OptionForm>) => void;
  onRemove: () => void;
}

export interface TaxFieldProps {
  value: string;
  onChange: (id: string) => void;
}

export interface QuotePreviewProps {
  lead: LeadDetail | undefined;
  vehicle: InterestVehicle;
  version: QuoteVersion;
}

export interface QuoteStatusProps {
  version: QuoteVersion;
  /** Unsaved changes must be saved first. */
  isDirty: boolean;
}

export interface ResponseDialogProps {
  version: QuoteVersion;
  status: 'accepted' | 'declined';
  onClose: () => void;
}

export interface PreviewLine {
  label: string;
  value: number;
  isTotal?: boolean;
}
