import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import type { SelectOption } from '@/shared/types/common.types';
import { localDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useAddContactPreferenceMutation } from '../customers.api';
import {
  CONTACT_CHANNELS,
  CONTACT_CHOICES,
  EVIDENCE_MAX,
  PREFERENCE_TEXT as TEXT,
} from '../customers.constants';
import type { ContactChannel, ContactChoice, PreferenceDialogProps } from '../customers.types';

const CHOICES: readonly SelectOption<ContactChoice>[] = [
  { value: 'opted_in', label: CONTACT_CHOICES.opted_in.label },
  { value: 'opted_out', label: CONTACT_CHOICES.opted_out.label },
  { value: 'unknown', label: CONTACT_CHOICES.unknown.label },
];

/** Writes down that the customer opted in or out of one channel, with when and how it is known. */
export function PreferenceDialog({ customerId, onClose }: PreferenceDialogProps) {
  const [channel, setChannel] = useState<ContactChannel>('email');
  const [preference, setPreference] = useState<ContactChoice>('opted_in');
  const [effectiveAt, setEffectiveAt] = useState(() => localDateTime(new Date()));
  const [evidence, setEvidence] = useState('');
  const [add, { isLoading, error }] = useAddContactPreferenceMutation();

  return (
    <FormDialog
      title={TEXT.ADD}
      submitLabel={TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      isDisabled={!effectiveAt}
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          channel,
          preference,
          effective_at: new Date(effectiveAt).toISOString(),
          evidence_ref: evidence.trim() || null,
        };
        void add({ customer_id: customerId, body }).then(({ data }) => {
          if (!data) return;
          notify.success(TEXT.SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <SelectField
        label={TEXT.CHANNEL}
        options={CONTACT_CHANNELS}
        value={channel}
        onChange={(value) => value && setChannel(value)}
        isRequired
      />
      <SelectField
        label={TEXT.PREFERENCE}
        options={CHOICES}
        value={preference}
        onChange={(value) => value && setPreference(value)}
        isRequired
      />
      <TextField
        type="datetime-local"
        label={TEXT.EFFECTIVE_AT}
        isRequired
        value={effectiveAt}
        onChange={({ target }) => setEffectiveAt(target.value)}
      />
      <TextField
        label={TEXT.EVIDENCE}
        placeholder={TEXT.EVIDENCE_HINT}
        maxLength={EVIDENCE_MAX}
        value={evidence}
        onChange={({ target }) => setEvidence(target.value)}
      />
    </FormDialog>
  );
}
