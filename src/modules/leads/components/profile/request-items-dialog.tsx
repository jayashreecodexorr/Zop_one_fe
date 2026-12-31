import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useAddOption, useLeadOptions } from '../../hooks/use-lead-options';
import { useUpdateLeadMutation } from '../../leads.api';
import { PROFILE_TEXT } from '../../lead-profile.constants';
import type { LeadFormDialogProps, RequestedItemKey } from '../../lead-profile.types';

/**
 * Asks the customer for every item not received or requested yet, in one message. Another document of
 * the dealership's list, or a new one, can be added to the request.
 */
export function RequestItemsDialog({ lead, onClose }: LeadFormDialogProps) {
  const missing = lead.requested_items.filter(({ status }) => status === 'missing');
  const { labelOf, optionsOf } = useLeadOptions();
  const addDocument = useAddOption('document_type');
  const [added, setAdded] = useState<RequestedItemKey[]>([]);
  const onLead = lead.requested_items.map(({ document_type: key }) => key);
  const items = [...missing.map(({ document_type: key }) => key), ...added];
  const [keys, setKeys] = useState<RequestedItemKey[]>(
    missing.map(({ document_type: key }) => key),
  );
  const [dueOn, setDueOn] = useState('');
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  const toggle = (key: RequestedItemKey, isOn: boolean) =>
    setKeys((current) => (isOn ? [...current, key] : current.filter((item) => item !== key)));

  return (
    <FormDialog
      title={PROFILE_TEXT.REQUEST_TITLE}
      submitLabel={PROFILE_TEXT.REQUEST_SEND}
      error={error}
      isBusy={isLoading}
      isDisabled={keys.length === 0}
      onSubmit={(event) => {
        event.preventDefault();
        void updateLead({
          id: lead.id,
          body: {
            requested_items: keys.map((key) => ({
              document_type: key,
              status: 'requested',
              ...(dueOn && { due_on: dueOn }),
            })),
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
      <p className="text-muted">
        {items.length === 0 ? PROFILE_TEXT.NOTHING_TO_REQUEST : PROFILE_TEXT.REQUEST_HINT}
      </p>
      <ul className="flex flex-col gap-2 empty:hidden">
        {items.map((key) => (
          <li key={key}>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={keys.includes(key)}
                onChange={({ target }) => toggle(key, target.checked)}
                className="accent-primary size-4"
              />
              {labelOf('document_type', key)}
            </label>
          </li>
        ))}
      </ul>
      <SearchSelectField
        label={PROFILE_TEXT.ADD_ITEM}
        placeholder={PROFILE_TEXT.CHOOSE_ITEM}
        options={optionsOf('document_type')}
        value=""
        onChange={(key) => {
          if (!key || keys.includes(key)) return;
          if (onLead.includes(key) && !items.includes(key)) {
            notify.warning(PROFILE_TEXT.ITEM_ON_LEAD);
            return;
          }
          if (!items.includes(key)) setAdded((current) => [...current, key]);
          toggle(key, true);
        }}
        onAdd={addDocument}
      />
      <TextField
        type="date"
        label={PROFILE_TEXT.ITEM_DUE}
        value={dueOn}
        onChange={({ target }) => setDueOn(target.value)}
      />
    </FormDialog>
  );
}
