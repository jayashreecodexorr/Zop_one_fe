import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useScheduleTestDriveMutation } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { InterestDialogProps } from './vehicle-interest-props.types';

/** Books a test drive of the vehicle with the current user. */
export function TestDriveDialog({ vehicle, onClose }: InterestDialogProps) {
  const [when, setWhen] = useState('');
  const [schedule, { isLoading, error }] = useScheduleTestDriveMutation();

  return (
    <FormDialog
      title={VEHICLE_INTEREST_TEXT.SCHEDULE_TITLE}
      submitLabel={VEHICLE_INTEREST_TEXT.SCHEDULE}
      error={error}
      isDisabled={isLoading || !when}
      onSubmit={(event) => {
        event.preventDefault();
        const scheduledAt = new Date(when).toISOString();
        void schedule({ id: vehicle.id, body: { scheduled_at: scheduledAt } }).then(({ data }) => {
          if (!data) return;
          notify.success(VEHICLE_INTEREST_TEXT.SCHEDULED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextField
        label={VEHICLE_INTEREST_TEXT.WHEN}
        type="datetime-local"
        required
        value={when}
        onChange={({ target }) => setWhen(target.value)}
      />
    </FormDialog>
  );
}
