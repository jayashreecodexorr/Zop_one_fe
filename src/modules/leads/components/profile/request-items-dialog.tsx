import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { PROFILE_TEXT, REQUESTED_ITEMS } from '../../lead-profile.constants';
import type { LeadFormDialogProps, RequestedItemKey } from '../../lead-profile.types';

/** Asks the customer for every item not received or requested yet, in one message. */
export function RequestItemsDialog({ lead, onClose }: LeadFormDialogProps) {
  const missing = lead.requested_items.filter(({ status }) => status === 'missing');
  const [keys, setKeys] = useState<RequestedItemKey[]>(
    missing.map(({ document_type: key }) => key),
  );
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  const toggle = (key: RequestedItemKey, isOn: boolean) =>
    setKeys((current) => (isOn ? [...current, key] : current.filter((item) => item !== key)));

  return (
    <FormDialog
      title={PROFILE_TEXT.REQUEST_TITLE}
      submitLabel={PROFILE_TEXT.REQUEST_SEND}
      error={error}
      isDisabled={isLoading || keys.length === 0}
      onSubmit={(event) => {
        event.preventDefault();
        void updateLead({
          id: lead.id,
          body: {
            requested_items: keys.map((key) => ({ document_type: key, status: 'requested' })),
          },
        }).then(({ data }) => {
          if (!data) return;
          if (data.email_sent) notify.success(PROFILE_TEXT.REQUEST_SENT);
          else notify.warning(PROFILE_TEXT.REQUEST_NOT_EMAILED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      {missing.length === 0 ? (
        <p className="text-muted">{PROFILE_TEXT.NOTHING_TO_REQUEST}</p>
      ) : (
        <>
          <p className="text-muted">{PROFILE_TEXT.REQUEST_HINT}</p>
          <ul className="flex flex-col gap-2">
            {missing.map(({ document_type: key }) => (
              <li key={key}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={keys.includes(key)}
                    onChange={({ target }) => toggle(key, target.checked)}
                    className="accent-primary size-4"
                  />
                  {REQUESTED_ITEMS[key]}
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
    </FormDialog>
  );
}
