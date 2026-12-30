import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { useUpdateLeadMutation } from '../../leads.api';
import {
  amountOf,
  DEFAULT_FREQUENCY,
  PROFILE_AMOUNTS,
  PROFILE_TEXT,
} from '../../lead-profile.constants';
import type { LeadFormDialogProps, LeadProfile, Timeframe } from '../../lead-profile.types';

export function ProfileDialog({ lead, onClose }: LeadFormDialogProps) {
  const [profile, setProfile] = useState<LeadProfile>(lead.profile);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();
  const [frequency, setFrequency] = useState(lead.fields?.payment_frequency ?? DEFAULT_FREQUENCY);
  const { labelOf, optionsOf } = useLeadOptions();
  const change = (patch: Partial<LeadProfile>) =>
    setProfile((current) => ({ ...current, ...patch }));

  return (
    <FormDialog
      title={PROFILE_TEXT.EDIT_TITLE}
      submitLabel={PROFILE_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        const body = { profile, payment_frequency: frequency };
        void updateLead({ id: lead.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(PROFILE_TEXT.SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={PROFILE_TEXT.TIMEFRAME}
          options={optionsOf('timeframe', profile.purchase_timeframe)}
          value={profile.purchase_timeframe ?? ''}
          onChange={(value: Timeframe | '') => change({ purchase_timeframe: value || null })}
          placeholder={PROFILE_TEXT.NOT_SET}
        />
        <SelectField
          label={PROFILE_TEXT.FREQUENCY}
          options={optionsOf('payment_frequency', frequency)}
          value={frequency}
          onChange={(next) => next && setFrequency(next)}
        />
        {PROFILE_AMOUNTS.map(({ key, label }) => (
          <TextField
            key={key}
            label={
              key === 'payment_goal' ? `${label} ${labelOf('payment_frequency', frequency)}` : label
            }
            inputMode="numeric"
            value={profile[key] ?? ''}
            onChange={({ target }) => change({ [key]: amountOf(target.value) })}
          />
        ))}
      </div>
    </FormDialog>
  );
}
