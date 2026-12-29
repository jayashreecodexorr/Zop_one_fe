import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import {
  amountOf,
  DEFAULT_FREQUENCY,
  PAYMENT_PERIODS,
  PROFILE_AMOUNTS,
  PROFILE_TEXT,
  TIMEFRAME_OPTIONS,
} from '../../lead-profile.constants';
import type { LeadFormDialogProps, LeadProfile, Timeframe } from '../../lead-profile.types';

export function ProfileDialog({ lead, onClose }: LeadFormDialogProps) {
  const [profile, setProfile] = useState<LeadProfile>(lead.profile);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();
  const frequency = lead.fields?.payment_frequency ?? DEFAULT_FREQUENCY;
  const change = (patch: Partial<LeadProfile>) =>
    setProfile((current) => ({ ...current, ...patch }));

  return (
    <FormDialog
      title={PROFILE_TEXT.EDIT_TITLE}
      submitLabel={PROFILE_TEXT.SAVE}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          profile,
          ...(profile.payment_goal !== null && { payment_frequency: frequency }),
        };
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
          options={TIMEFRAME_OPTIONS}
          value={profile.purchase_timeframe ?? ''}
          onChange={(value: Timeframe | '') => change({ purchase_timeframe: value || null })}
          placeholder={PROFILE_TEXT.NOT_SET}
        />
        {PROFILE_AMOUNTS.map(({ key, label }) => (
          <TextField
            key={key}
            label={key === 'payment_goal' ? `${label} ${PAYMENT_PERIODS[frequency]}` : label}
            inputMode="numeric"
            value={profile[key] ?? ''}
            onChange={({ target }) => change({ [key]: amountOf(target.value) })}
          />
        ))}
      </div>
    </FormDialog>
  );
}
