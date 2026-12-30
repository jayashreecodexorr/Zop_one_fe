import { useUpdateReceiptMutation, useUploadReceiptProofMutation } from './receipts.api';
import type { Receipt } from './receipts.types';

/** Uploads a file and links it to its receipt; answers whether both worked. */
export function useReceiptProof() {
  const [upload, uploading] = useUploadReceiptProofMutation();
  const [update, updating] = useUpdateReceiptMutation();

  const addProof = async (receipt: Receipt, file: File): Promise<boolean> => {
    const { data: saved } = await upload({ receipt, file });
    if (!saved) return false;
    const { id, lead_id: leadId } = receipt;
    const { data } = await update({ id, lead_id: leadId, body: { proof_id: saved.id } });
    return Boolean(data);
  };

  return { addProof, isBusy: uploading.isLoading || updating.isLoading };
}
