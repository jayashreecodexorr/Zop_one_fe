'use client';

import { useState } from 'react';
import { CheckboxList } from '@/shared/components/ui/checkbox-list';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useInviteUserMutation, useUpdateMemberMutation } from '../settings.api';
import { SETTINGS_TEXT } from '../settings.constants';
import type { InviteUserDialogProps, InviteUserDto } from '../settings.types';

export function InviteUserDialog({ team, member, onClose }: InviteUserDialogProps) {
  const [values, setValues] = useState<InviteUserDto>(() => ({
    name: member?.name ?? '',
    email: member?.email ?? '',
    role_id: member?.role_id ?? '',
    team_ids: member?.team_ids ?? [],
  }));
  const [isChecked, setIsChecked] = useState(false);
  const [invite, inviting] = useInviteUserMutation();
  const [update, updating] = useUpdateMemberMutation();
  const change = (patch: Partial<InviteUserDto>) =>
    setValues((current) => ({ ...current, ...patch }));
  const isMissing = !values.name.trim() || !values.email.trim() || !values.role_id;

  return (
    <FormDialog
      title={member ? `${SETTINGS_TEXT.EDIT} ${member.name}` : SETTINGS_TEXT.INVITE_TITLE}
      submitLabel={member ? SETTINGS_TEXT.SAVE : SETTINGS_TEXT.INVITE}
      error={inviting.error ?? updating.error}
      isDisabled={inviting.isLoading || updating.isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (isMissing) return;
        const { name, email, ...access } = values;
        const request = member
          ? update({
              id: member.id,
              ...(member.is_locked ? { team_ids: access.team_ids } : access),
            })
          : invite({ ...access, name: name.trim(), email: email.trim() });
        void request.then(({ data }) => {
          if (!data) return;
          notify.success(member ? SETTINGS_TEXT.SAVED_MEMBER : SETTINGS_TEXT.INVITED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextField
        label={SETTINGS_TEXT.NAME}
        value={values.name}
        disabled={Boolean(member)}
        onChange={({ target }) => change({ name: target.value })}
      />
      <TextField
        type="email"
        label={SETTINGS_TEXT.EMAIL}
        value={values.email}
        disabled={Boolean(member)}
        onChange={({ target }) => change({ email: target.value })}
      />
      {member?.is_locked ? (
        <TextField
          label={SETTINGS_TEXT.ROLE}
          value={`${member.role_name} · ${SETTINGS_TEXT.LOCKED_ROLE}`}
          readOnly
        />
      ) : (
        <SelectField
          label={SETTINGS_TEXT.ROLE}
          placeholder={SETTINGS_TEXT.CHOOSE_ROLE}
          options={team.roles.map(({ id, name }) => ({ value: id, label: name }))}
          value={values.role_id}
          onChange={(roleId) => change({ role_id: roleId })}
        />
      )}
      <CheckboxList
        label={SETTINGS_TEXT.TEAMS}
        options={team.teams.map(({ id, name }) => ({ value: id, label: name }))}
        values={values.team_ids}
        onChange={(teamIds) => change({ team_ids: teamIds })}
      />
      {!member && <p className="text-muted text-xs">{SETTINGS_TEXT.INVITE_HINT}</p>}
      {isChecked && isMissing && <p className="text-danger text-xs">{SETTINGS_TEXT.REQUIRED}</p>}
    </FormDialog>
  );
}
