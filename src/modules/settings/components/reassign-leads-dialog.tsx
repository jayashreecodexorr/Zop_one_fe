import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { useReassignLeadsMutation } from '../settings.api';
import { SETTINGS_TEXT } from '../settings.constants';
import type { MemberDialogProps } from '../settings.types';
import { reassignTargets } from '../settings.utils';

/** Moves every open lead of the member to one active member. */
export function ReassignLeadsDialog({ team, member, onClose }: MemberDialogProps) {
  const [toUserId, setToUserId] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [reassign, { isLoading, error }] = useReassignLeadsMutation();

  return (
    <FormDialog
      title={`${SETTINGS_TEXT.REASSIGN_TITLE} · ${member.name}`}
      submitLabel={SETTINGS_TEXT.REASSIGN}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!toUserId) return;
        void reassign({ id: member.id, to_user_id: toUserId }).then(({ data }) => {
          if (!data) return;
          notify.success(`${data.moved} ${SETTINGS_TEXT.REASSIGNED}`);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <SelectField
        label={`${SETTINGS_TEXT.REASSIGN} ${member.open_leads_count} ${SETTINGS_TEXT.OPEN_LEADS} to`}
        placeholder={SETTINGS_TEXT.CHOOSE_MEMBER}
        isRequired
        options={reassignTargets(team, member)}
        value={toUserId}
        onChange={setToUserId}
      />
      {isChecked && !toUserId && (
        <p className="text-danger text-xs">{SETTINGS_TEXT.CHOOSE_MEMBER}</p>
      )}
    </FormDialog>
  );
}
