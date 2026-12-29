import { useState } from 'react';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { useDisableMemberMutation } from '../settings.api';
import { SETTINGS_TEXT } from '../settings.constants';
import type { MemberDialogProps } from '../settings.types';
import { reassignTargets } from '../settings.utils';

/** Deactivating stops the sign-in at once; the open leads can go to another member first. */
export function DeactivateDialog({ team, member, onClose }: MemberDialogProps) {
  const [reassignToId, setReassignToId] = useState('');
  const [disable, { isLoading, error }] = useDisableMemberMutation();

  return (
    <ConfirmDialog
      title={SETTINGS_TEXT.DISABLE_TITLE}
      confirmLabel={SETTINGS_TEXT.DISABLE}
      isDanger
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() =>
        void disable({ id: member.id, reassign_to_id: reassignToId || null }).then(({ data }) => {
          if (!data) return;
          notify.success(SETTINGS_TEXT.DISABLED);
          onClose();
        })
      }
      onClose={onClose}
    >
      <p>
        <span className="font-medium">{member.name}</span> ({member.email})
      </p>
      <p className="text-muted">{SETTINGS_TEXT.DISABLE_TEXT}</p>
      {member.open_leads_count > 0 && (
        <div className="pt-2 text-left">
          <SelectField
            label={`${SETTINGS_TEXT.REASSIGN} ${member.open_leads_count} ${SETTINGS_TEXT.OPEN_LEADS} to`}
            placeholder={SETTINGS_TEXT.LEAVE_UNASSIGNED}
            options={reassignTargets(team, member)}
            value={reassignToId}
            onChange={setReassignToId}
          />
        </div>
      )}
    </ConfirmDialog>
  );
}
