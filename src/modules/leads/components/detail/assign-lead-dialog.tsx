import { useState } from 'react';
import { usePeople } from '../../hooks/use-people';
import { useUpdateLeadMutation } from '../../leads.api';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { ASSIGN_TEXT } from './lead-flow.constants';
import type { AssignLeadDialogProps } from './lead-detail.types';

/** Gives an unassigned lead a salesperson, from Home and the showroom board; same request as Reassign. */
export function AssignLeadDialog({ lead, onClose }: AssignLeadDialogProps) {
  const { options: owners } = usePeople();
  const [ownerId, setOwnerId] = useState('');
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  return (
    <FormDialog
      title={`${ASSIGN_TEXT.TITLE}: ${lead.name}`}
      submitLabel={ASSIGN_TEXT.SUBMIT}
      error={error}
      isBusy={isLoading}
      isDisabled={!ownerId}
      onSubmit={(event) => {
        event.preventDefault();
        if (!ownerId) return;
        void updateLead({ id: lead.id, body: { owner_id: ownerId } }).then(({ data }) => {
          if (!data) return;
          notify.success(ASSIGN_TEXT.DONE);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <SelectField
        label={ASSIGN_TEXT.TO}
        placeholder={ASSIGN_TEXT.CHOOSE}
        options={owners}
        value={ownerId}
        onChange={setOwnerId}
      />
    </FormDialog>
  );
}
