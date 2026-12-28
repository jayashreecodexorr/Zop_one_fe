import type { SelectOption } from '@/shared/types/common.types';
import type { PaymentFrequency, QuoteChannel, QuoteField } from './quote.types';

export const QUOTE_TEXT = {
  BACK: 'Back to the lead',
  VEHICLE: 'Vehicle',
  STOCK: 'Stock #',
  NO_VEHICLE: 'The lead has no vehicle in stock. Enter the price by hand.',
  PRICE: 'Price',
  TRADE_IN: 'Trade-in',
  TRADE_IN_NAME: 'Trade-in vehicle',
  TRADE_IN_HINT: 'Year, make and model',
  FINANCE: 'Finance',
  FREQUENCY: 'Payments',
  PREVIEW: 'What the customer sees',
  HELLO: 'Hi',
  INTRO: 'here is your quote from Cardora Brampton:',
  SUBTOTAL: 'Price after discount',
  TAXABLE: 'Taxable amount',
  TAX: 'HST',
  TOTAL: 'Total',
  DOWN: 'Down payment',
  FINANCED: 'Amount financed',
  PER: 'per',
  FOR: 'for',
  MONTHS: 'months at',
  APR: 'APR',
  SEND_BY: 'Send by',
  SAVE: 'Save draft',
  SAVED: 'Quote saved as a draft',
  PDF: 'Download PDF',
  SEND: 'Send quote',
  SENT: 'Quote sent by',
  LAST_SENT: 'Last sent',
  NOTE: 'Estimate only. Taxes and payments are confirmed by the finance office.',
} as const;

export const PRICE_FIELDS: readonly QuoteField[] = [
  { key: 'price', label: 'Vehicle price', unit: '$' },
  { key: 'admin_fee', label: 'Admin fee', unit: '$' },
  { key: 'discount', label: 'Discount', unit: '$' },
  { key: 'tax_rate', label: 'HST', unit: '%' },
];

export const FINANCE_FIELDS: readonly QuoteField[] = [
  { key: 'down_payment', label: 'Down payment', unit: '$' },
  { key: 'term_months', label: 'Term', unit: 'mo' },
  { key: 'apr_percent', label: 'Interest rate', unit: '%' },
];

export const FREQUENCY_OPTIONS: readonly SelectOption<PaymentFrequency>[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'bi_weekly', label: 'Bi-weekly' },
  { value: 'weekly', label: 'Weekly' },
];

export const FREQUENCY_UNITS: Readonly<Record<PaymentFrequency, string>> = {
  monthly: 'month',
  bi_weekly: 'two weeks',
  weekly: 'week',
};

export const CHANNEL_OPTIONS: readonly SelectOption<QuoteChannel>[] = [
  { value: 'sms', label: 'SMS' },
  { value: 'email', label: 'Email' },
  { value: 'whatsapp', label: 'WhatsApp' },
];
