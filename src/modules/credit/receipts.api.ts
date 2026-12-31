import { baseApi } from '@/services/base-api';
import { PROOF_CATEGORIES } from './receipts.constants';
import type {
  AddReceiptArgs,
  Receipt,
  ReceiptFile,
  ReceiptList,
  ReceiptProofArgs,
  UpdateReceiptArgs,
} from './receipts.types';

const leadUrl = (leadId: string): string => `/leads/${encodeURIComponent(leadId)}`;

/** Money received changes the down payment, the quotes of the lead and its activity. */
const tagsOf = (receipt: Pick<Receipt, 'lead_id'> | undefined) =>
  receipt
    ? ([
        { type: 'Credit', id: receipt.lead_id },
        { type: 'Lead', id: receipt.lead_id },
        'Quote',
        'VehicleInterest',
      ] as const)
    : [];

const receiptsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getReceipts: build.query<ReceiptList, string>({
      query: (leadId) => `${leadUrl(leadId)}/receipts`,
      providesTags: (_result, _error, leadId) => [{ type: 'Credit', id: leadId }],
    }),
    getReceiptFiles: build.query<ReceiptFile[], string>({
      query: (leadId) => ({
        url: `${leadUrl(leadId)}/attachments`,
        params: { record_type: 'receipt' },
      }),
      providesTags: (_result, _error, leadId) => [{ type: 'Credit', id: leadId }],
    }),
    addReceipt: build.mutation<Receipt, AddReceiptArgs>({
      query: ({ lead_id: leadId, body }) => ({
        url: `${leadUrl(leadId)}/receipts`,
        method: 'POST',
        body,
      }),
      invalidatesTags: tagsOf,
    }),
    updateReceipt: build.mutation<Receipt, UpdateReceiptArgs>({
      query: ({ id, body }) => ({
        url: `/receipts/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: tagsOf,
    }),
    uploadReceiptProof: build.mutation<ReceiptFile, ReceiptProofArgs>({
      query: ({ receipt, file }) => {
        const body = new FormData();
        body.append('file', file);
        return {
          url: `${leadUrl(receipt.lead_id)}/attachments`,
          method: 'POST',
          params: {
            record_type: 'receipt',
            record_id: receipt.id,
            category: PROOF_CATEGORIES[receipt.kind],
          },
          body,
        };
      },
    }),
  }),
});

export const {
  useGetReceiptsQuery,
  useGetReceiptFilesQuery,
  useAddReceiptMutation,
  useUpdateReceiptMutation,
  useUploadReceiptProofMutation,
} = receiptsApi;
