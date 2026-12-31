import { http } from 'msw';
import type { AddReceiptArgs, Receipt, ReceiptFile, UpdateReceiptArgs } from '@/modules/credit';
import { localDateTime } from '@/shared/utils/format-date';
import {
  downPaymentOf,
  RECEIPT_FILES,
  RECEIPTS,
  receiptsOf,
  receivedOf,
} from '../data/receipts.data';
import { can, leadsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const isSeen = (request: Request, leadId: string): boolean =>
  leadsInView(request).some(({ id }) => id === leadId);

export const receiptsHandlers = [
  http.get<IdParams>(apiUrl('/leads/:id/receipts'), ({ params, request }) =>
    isSeen(request, params.id)
      ? success({
          items: receiptsOf(params.id),
          verified_total: receivedOf(params.id, () => true),
          down_payment_received: downPaymentOf(params.id),
        })
      : notFound(),
  ),
  http.post<IdParams, AddReceiptArgs['body']>(
    apiUrl('/leads/:id/receipts'),
    async ({ params, request }) => {
      if (!isSeen(request, params.id)) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      const body = await request.json();
      if (!(body.amount > 0)) return failure('VALIDATION_FAILED', 'Enter the amount');
      if (RECEIPTS.some(({ external_ref: ref }) => ref === body.external_ref)) {
        return failure('ALREADY_EXISTS', 'This receipt number is used already');
      }
      const receipt: Receipt = {
        ...body,
        id: `receipt-${crypto.randomUUID()}`,
        lead_id: params.id,
        proof_id: null,
        row_version: 1,
      };
      RECEIPTS.unshift(receipt);
      return created(receipt, 'Receipt saved');
    },
  ),
  http.patch<IdParams, UpdateReceiptArgs['body']>(
    apiUrl('/receipts/:id'),
    async ({ params, request }) => {
      const place = RECEIPTS.findIndex(({ id }) => id === params.id);
      const receipt = RECEIPTS[place];
      if (!receipt || !isSeen(request, receipt.lead_id)) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      if (receipt.status === 'voided') return failure('INVALID_STATE', 'This receipt is voided');
      const { status = receipt.status, proof_id: proof = receipt.proof_id } = await request.json();
      const saved = { ...receipt, status, proof_id: proof, row_version: receipt.row_version + 1 };
      RECEIPTS[place] = saved;
      return success(saved, 'Saved');
    },
  ),
  http.get<IdParams>(apiUrl('/leads/:id/attachments'), ({ params, request }) =>
    isSeen(request, params.id) ? success(RECEIPT_FILES.get(params.id) ?? []) : notFound(),
  ),
  http.post<IdParams>(apiUrl('/leads/:id/attachments'), async ({ params, request }) => {
    if (!isSeen(request, params.id)) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const recordId = new URL(request.url).searchParams.get('record_id') ?? '';
    const file = (await request.formData()).get('file');
    if (!(file instanceof File)) return failure('VALIDATION_FAILED', 'Choose a file');
    const saved: ReceiptFile = {
      id: `receipt-file-${crypto.randomUUID()}`,
      record_id: recordId,
      name: file.name,
      size: file.size,
      uploaded_by: crmUserOf(request).name,
      uploaded_at: localDateTime(new Date()),
      url: URL.createObjectURL(file),
    };
    RECEIPT_FILES.set(params.id, [saved, ...(RECEIPT_FILES.get(params.id) ?? [])]);
    return created(saved, 'Uploaded');
  }),
];
