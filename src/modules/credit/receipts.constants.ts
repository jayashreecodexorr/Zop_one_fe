import type { Tone } from '@/shared/types/common.types';
import type { ReceiptKind, ReceiptStatus } from './receipts.types';

export const RECEIPT_STATUS_TONES: Readonly<Record<ReceiptStatus, Tone>> = {
  pending: 'warning',
  verified: 'success',
  voided: 'neutral',
};

/** The kind of file that proves each kind of receipt. */
export const PROOF_CATEGORIES: Readonly<Record<ReceiptKind, string>> = {
  deposit: 'deposit_receipt',
  down_payment: 'down_payment_receipt',
  refund: 'refund_confirmation',
};

/** What the file picker offers; the backend takes the same kinds. */
export const PROOF_ACCEPT = '.pdf,image/png,image/jpeg,image/webp';
export const REF_MAX = 128;

export const RECEIPT_TEXT = {
  TITLE: 'Receipts',
  ADD: 'Add receipt',
  NONE: 'No receipts yet.',
  SAVED: 'Receipt saved',
  SAVE: 'Save',
  KIND: 'Payment type',
  AMOUNT: 'Amount ($)',
  REFERENCE: 'Receipt number',
  PAID_AT: 'Paid on',
  STATUS: 'Status',
  STATUS_HINT:
    'Only a verified receipt counts in the amount received. Each receipt number is used once.',
  VEHICLE: 'Vehicle',
  ANY_VEHICLE: 'Not for one vehicle',
  COUNTS: 'Count this deposit toward the down payment',
  NOT_COUNTED: 'not in the down payment',
  ORIGINAL: 'Refund of',
  NO_ORIGINAL: 'A refund needs a verified receipt first.',
  NOTE: 'Note',
  PROOF: 'Proof of payment',
  PROOF_FAILED: 'The receipt is saved, but the file is not. Add the proof again.',
  PROOF_SAVED: 'Proof added',
  OPEN_PROOF: 'Open the proof',
  MENU: 'Receipt actions',
  VOID: 'Void',
  VOID_TITLE: 'Void receipt',
  VOID_HINT: 'It no longer counts in the amount received. This cannot be undone.',
} as const;
