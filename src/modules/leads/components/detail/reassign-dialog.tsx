import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { peopleChanges, peopleOf } from '../../lead-people.utils';
import { useUpdateLeadMutation } from '../../leads.api';
import { LeadPeopleFields } from '../lead-people-fields';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { LeadDialogProps } from './lead-detail.types';

/** Changes the salesperson, the BDC agents and the finance advisor of the lead. */
export function ReassignDialog({ lead, onClose }: LeadDialogProps) {
  const saved = peopleOf(lead);
  const [people, setPeople] = useState(saved);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  return (
    <FormDialog
      title={DETAIL_TEXT.REASSIGN}
      submitLabel={DETAIL_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        const body = peopleChanges(saved, people);
        if (Object.keys(body).length === 0) {
          onClose();
          return;
        }
        void updateLead({ id: lead.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(DETAIL_TEXT.REASSIGNED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <LeadPeopleFields
        value={people}
        onChange={(patch) => setPeople((current) => ({ ...current, ...patch }))}
        lead={lead}
      />
    </FormDialog>
  );
}
