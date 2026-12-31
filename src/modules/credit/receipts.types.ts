import type { StoredFile } from '@/shared/types/common.types';
import type { CreditSectionProps } from './components/credit-props.types';

export type ReceiptKind = 'deposit' | 'down_payment' | 'refund';
/** Only verified receipts count. */
export type ReceiptStatus = 'pending' | 'verified' | 'voided';

export interface Receipt {
  id: string;
  lead_id: string;
  external_ref: string;
  kind: ReceiptKind;
  amount: number;
  status: ReceiptStatus;
  counts_as_down: boolean;
  vehicle_interest_id: string | null;
  original_receipt_id: string | null;
  paid_at: string;
  proof_id: string | null;
  allocation_note: string | null;
  row_version: number;
}

/** GET /leads/:id/receipts, newest first. */
export interface ReceiptList {
  items: Receipt[];
  verified_total: number;
  down_payment_received: number;
}

/** Body of POST /leads/:id/receipts; a refund names the receipt it pays back. */
interface ReceiptDto {
  external_ref: string;
  source: 'manual';
  kind: ReceiptKind;
  amount: number;
  status: Exclude<ReceiptStatus, 'voided'>;
  counts_as_down: boolean;
  vehicle_interest_id: string | null;
  original_receipt_id: string | null;
  /** ISO date-time with its time zone. */
  paid_at: string;
  allocation_note: string | null;
}

export interface AddReceiptArgs {
  lead_id: string;
  body: ReceiptDto;
}

export interface UpdateReceiptArgs {
  id: string;
  lead_id: string;
  body: { status?: ReceiptStatus; proof_id?: string; row_version?: number };
}

export interface ReceiptProofArgs {
  receipt: Receipt;
  file: File;
}

/** A private file or of one of its records. */
export interface ReceiptFile extends StoredFile {
  record_id: string;
}

export type ReceiptAction = 'Verify' | 'Add proof' | 'Void';

export interface ReceiptForm {
  kind: ReceiptKind;
  amount: string;
  external_ref: string;
  paid_at: string;
  status: ReceiptStatus;
  counts_as_down: boolean;
  vehicle_interest_id: string;
  original_receipt_id: string;
  note: string;
}

export interface ReceiptDialogProps extends CreditSectionProps {
  receipts: readonly Receipt[];
  onClose: () => void;
}

export interface ReceiptRowProps {
  receipt: Receipt;
  proof: ReceiptFile | undefined;
  /** False without credit.viewSensitive: nothing can be changed. */
  canChange: boolean;
}
