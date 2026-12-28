import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useAddWalkInMutation } from '../appointments.api';
import { APPOINTMENTS_TEXT } from '../appointments.constants';
import type { WalkInDialogProps, WalkInDto } from '../appointments.types';

const EMPTY: WalkInDto = { name: '', phone: '', vehicle: '', owner_id: '' };

/** A customer who came in without an appointment: a new lead that starts in the showroom. */
export function WalkInDialog({ salespeople, onClose }: WalkInDialogProps) {
  const [values, setValues] = useState(EMPTY);
  const [isChecked, setIsChecked] = useState(false);
  const [addWalkIn, { isLoading, error }] = useAddWalkInMutation();
  const change = (patch: Partial<WalkInDto>) => setValues((current) => ({ ...current, ...patch }));
  const isMissing = !values.name.trim() || !values.phone.trim();

  return (
    <FormDialog
      title={APPOINTMENTS_TEXT.WALK_IN_TITLE}
      submitLabel={APPOINTMENTS_TEXT.ADD_WALK_IN}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (isMissing) return;
        void addWalkIn(values).then(({ data }) => {
          if (!data) return;
          notify.success(APPOINTMENTS_TEXT.WALK_IN_ADDED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextField
        label={APPOINTMENTS_TEXT.NAME}
        isRequired
        value={values.name}
        onChange={(event) => change({ name: event.target.value })}
        error={isChecked && !values.name.trim() ? APPOINTMENTS_TEXT.REQUIRED : undefined}
      />
      <TextField
        label={APPOINTMENTS_TEXT.PHONE}
        type="tel"
        isRequired
        value={values.phone}
        onChange={(event) => change({ phone: event.target.value })}
        error={isChecked && !values.phone.trim() ? APPOINTMENTS_TEXT.REQUIRED : undefined}
      />
      <TextField
        label={APPOINTMENTS_TEXT.VEHICLE}
        value={values.vehicle}
        onChange={(event) => change({ vehicle: event.target.value })}
      />
      <SelectField
        label={APPOINTMENTS_TEXT.ASSIGN_TO}
        placeholder={APPOINTMENTS_TEXT.LEAVE_UNASSIGNED}
        options={salespeople.map(({ id, name }) => ({ value: id, label: name }))}
        value={values.owner_id}
        onChange={(ownerId) => change({ owner_id: ownerId })}
      />
    </FormDialog>
  );
}
