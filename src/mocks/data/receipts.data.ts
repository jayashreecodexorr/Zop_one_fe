import type { Receipt, ReceiptFile } from '@/modules/credit';
import { interestIdOf } from './lead-labels.data';

const CENTS = 100;

export const roundCents = (amount: number): number => Math.round(amount * CENTS) / CENTS;

/** Newest first; Michael paid the whole down payment of the Civic. */
export const RECEIPTS: Receipt[] = [
  {
    id: 'receipt-1',
    lead_id: 'lead-1',
    external_ref: 'R-20418',
    kind: 'down_payment',
    amount: 5000,
    status: 'verified',
    counts_as_down: true,
    vehicle_interest_id: interestIdOf('lead-1', '2024 Honda Civic EX'),
    original_receipt_id: null,
    paid_at: '2026-12-18T14:00:00',
    proof_id: 'receipt-file-1',
    allocation_note: null,
    row_version: 1,
  },
];

/** The proofs of payment, by lead. */
export const RECEIPT_FILES = new Map<string, ReceiptFile[]>([
  [
    'lead-1',
    [
      {
        id: 'receipt-file-1',
        record_id: 'receipt-1',
        name: 'Down payment receipt.pdf',
        size: 96_000,
        uploaded_by: 'Sam Ortiz',
        uploaded_at: '2026-12-18T14:05',
        url: null,
      },
    ],
  ],
]);

export const receiptsOf = (leadId: string): Receipt[] =>
  RECEIPTS.filter(({ lead_id: id }) => id === leadId);

/** Verified payments that match, less their verified refunds. */
export const receivedOf = (leadId: string, matches: (receipt: Receipt) => boolean): number =>
  roundCents(
    receiptsOf(leadId)
      .filter(({ status }) => status === 'verified')
      .reduce((sum, receipt) => {
        const isRefund = receipt.kind === 'refund';
        const payment = isRefund
          ? RECEIPTS.find(({ id }) => id === receipt.original_receipt_id)
          : receipt;
        if (!payment || !matches(payment)) return sum;
        return sum + receipt.amount * (isRefund ? -1 : 1);
      }, 0),
  );

export const downPaymentOf = (leadId: string): number =>
  receivedOf(leadId, ({ counts_as_down: countsAsDown }) => countsAsDown);
