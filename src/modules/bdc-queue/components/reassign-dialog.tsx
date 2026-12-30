import { useState } from 'react';
import { useGetLeadStatsQuery } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { useReassignQueueLeadMutation } from '../bdc-queue.api';
import { QUEUE_TEXT } from '../bdc-queue.constants';
import type { ReassignDialogProps } from '../bdc-queue.types';

export function ReassignDialog({ item, onClose }: ReassignDialogProps) {
  const { data: stats } = useGetLeadStatsQuery();
  const [workerId, setWorkerId] = useState('');
  const [reassign, { isLoading, error }] = useReassignQueueLeadMutation();
  const people = (stats?.owners ?? [])
    .filter(({ id }) => id !== item.worker.id)
    .map(({ id, name, title }) => ({ value: id, label: `${name} (${title})` }));

  return (
    <FormDialog
      title={`${QUEUE_TEXT.REASSIGN_TITLE}: ${item.customer}`}
      submitLabel={QUEUE_TEXT.REASSIGN}
      error={error}
      isBusy={isLoading}
      isDisabled={!workerId}
      onSubmit={(event) => {
        event.preventDefault();
        void reassign({ lead_id: item.lead_id, worker_id: workerId }).then(({ error: failed }) => {
          if (failed) return;
          notify.success(QUEUE_TEXT.REASSIGNED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <SelectField
        label={QUEUE_TEXT.REASSIGN_TO}
        placeholder={QUEUE_TEXT.REASSIGN_TO}
        options={people}
        value={workerId}
        onChange={setWorkerId}
      />
    </FormDialog>
  );
}
