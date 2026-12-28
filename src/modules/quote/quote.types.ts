export type PaymentFrequency = 'monthly' | 'bi_weekly' | 'weekly';

export type QuoteChannel = 'sms' | 'email' | 'whatsapp';

/** What the salesperson types; amounts in dollars, rates in percent. */
export interface QuoteInput {
  price: number;
  admin_fee: number;
  discount: number;
  /** Empty when there is no trade-in. */
  trade_in_name: string;
  trade_in_value: number;
  tax_rate: number;
  down_payment: number;
  term_months: number;
  apr_percent: number;
  frequency: PaymentFrequency;
}

export interface QuoteTotals {
  /** Price and admin fee, less the discount. */
  subtotal: number;
  /** Subtotal less the trade-in: in Ontario the tax is paid on the difference. */
  taxable: number;
  tax: number;
  total: number;
  /** Total less the down payment. */
  financed: number;
  /** One payment of the chosen frequency. */
  payment: number;
}

interface QuoteCustomer {
  name: string;
  phone: string;
  email: string;
}

interface QuoteVehicle {
  name: string;
  stock_number: string;
  image_url: string;
}

/** Response of GET /leads/:id/quote: the saved draft, or a new one from the lead's vehicle. */
export interface Quote {
  lead_id: string;
  customer: QuoteCustomer;
  vehicle: QuoteVehicle | null;
  input: QuoteInput;
  status: 'draft' | 'sent';
  sent_at: string | null;
}

/** Body of POST /leads/:id/quote/send; the backend saves the quote and sends the summary. */
export interface SendQuoteDto {
  channel: QuoteChannel;
  input: QuoteInput;
}

export interface SaveQuoteArgs {
  lead_id: string;
  input: QuoteInput;
}

export interface SendQuoteArgs extends SendQuoteDto {
  lead_id: string;
}

export interface QuoteField {
  key: Exclude<keyof QuoteInput, 'trade_in_name' | 'frequency'>;
  label: string;
  /** Shown before the value: $ for amounts, nothing for months and rates. */
  unit: '$' | '%' | 'mo';
}

export interface QuotePageProps {
  leadId: string;
}

export interface QuoteFormProps {
  input: QuoteInput;
  onChange: (patch: Partial<QuoteInput>) => void;
}

export interface QuotePreviewProps {
  quote: Quote;
  input: QuoteInput;
  totals: QuoteTotals;
}
