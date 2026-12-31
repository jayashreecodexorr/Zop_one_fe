import type { SensitiveField } from '@/modules/credit';
import type { ImportPreview } from '@/modules/imports';
import type { QuoteDto, QuoteVersion } from '@/modules/quote';
import type { IdParams } from './mocks.types';

/** Types of the static demo only: with a backend these records are never mocked. */

/** The sample sheet of an import type, the same for any file. */
export type ImportSample = Omit<ImportPreview, 'file_id' | 'file_name' | 'type'>;

export interface ApplicantParams extends IdParams {
  applicant_id: string;
}

export interface DocumentParams extends IdParams {
  document_id: string;
}

/** The full SIN and licence number of an applicant, kept apart and never sent unless revealed. */
export type MockSecrets = Partial<Record<SensitiveField, string>>;

/** Only what is typed or copied; the totals are worked out when the version is read. */
export interface MockQuote
  extends
    Omit<QuoteDto, 'options'>,
    Pick<
      QuoteVersion,
      | 'id'
      | 'worksheet_id'
      | 'worksheet_number'
      | 'version_number'
      | 'vehicle_interest_id'
      | 'status'
      | 'row_version'
      | 'advertised_price'
      | 'trade_value'
      | 'payoff_amount'
      | 'tax_rate_percent'
      | 'approved_by'
      | 'approved_at'
      | 'presented_at'
      | 'responded_at'
      | 'response_notes'
      | 'created_by'
      | 'created_at'
    > {
  lead_id: string;
  has_trade_credit: boolean;
  options: (QuoteDto['options'][number] & IdParams)[];
  /** Null on a draft, which follows the receipts; set once the version is presented. */
  deposit_received: number | null;
}

export type QuoteTotals = Pick<
  QuoteVersion,
  | 'discount'
  | 'subtotal'
  | 'tax_total'
  | 'trade_tax_credit'
  | 'purchase_total'
  | 'trade_equity'
  | 'net_price'
  | 'amount_financed'
  | 'balance_due'
  | 'deposit_received'
>;

export type PaymentPlan = Pick<
  QuoteVersion['options'][number],
  'payment_count' | 'payment_amount' | 'final_payment' | 'total_payments' | 'borrowing_cost'
>;
