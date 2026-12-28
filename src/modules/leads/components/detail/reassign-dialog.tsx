import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { useGetLeadStatsQuery, useUpdateLeadMutation } from '../../leads.api';
import { LEADS_TEXT } from '../../leads.constants';
import type { UpdateLeadDto } from '../../leads.types';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { LeadDialogProps } from './lead-detail.types';

/** Gives the lead to another sales rep and BDC agent; each can also be left empty. */
export function ReassignDialog({ lead, onClose }: LeadDialogProps) {
  const { data: stats } = useGetLeadStatsQuery();
  const [ownerId, setOwnerId] = useState(lead.owner?.id ?? '');
  const [bdcAgentId, setBdcAgentId] = useState(lead.bdc_agent?.id ?? '');
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();
  const people = (stats?.owners ?? []).map(({ id, name, title }) => ({
    value: id,
    label: `${name} (${title})`,
  }));

  /** Only what changed, so the activity names it. */
  const bodyOf = (): UpdateLeadDto => ({
    ...(ownerId !== (lead.owner?.id ?? '') && { owner_id: ownerId || null }),
    ...(bdcAgentId !== (lead.bdc_agent?.id ?? '') && { bdc_agent_id: bdcAgentId || null }),
  });

  return (
    <FormDialog
      title={DETAIL_TEXT.REASSIGN}
      submitLabel={DETAIL_TEXT.SAVE}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        const body = bodyOf();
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
      <SelectField
        label={DETAIL_TEXT.REASSIGN_TO}
        placeholder={LEADS_TEXT.UNASSIGNED}
        options={people}
        value={ownerId}
        onChange={setOwnerId}
      />
      <SelectField
        label={DETAIL_TEXT.REASSIGN_BDC}
        placeholder={DETAIL_TEXT.NO_BDC}
        options={people}
        value={bdcAgentId}
        onChange={setBdcAgentId}
      />
    </FormDialog>
  );
}
