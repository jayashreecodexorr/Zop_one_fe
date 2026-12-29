import { useState } from 'react';
import { CheckboxList } from '@/shared/components/ui/checkbox-list';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import { notify } from '@/shared/utils/notify';
import { useCreateTeamMutation, useUpdateTeamMutation } from '../settings.api';
import { SETTINGS_TEXT } from '../settings.constants';
import type { TeamDialogProps, TeamDto } from '../settings.types';

const NO_LEAD = '';

/** A drawer to name a team, pick its members and its lead, who is one of them. */
export function TeamDialog({ team, editing, onClose }: TeamDialogProps) {
  const [values, setValues] = useState<TeamDto>(() => ({
    name: editing?.name ?? '',
    lead_user_id: editing?.lead_user_id ?? null,
    member_ids: editing
      ? team.members
          .filter(({ team_ids: teamIds }) => teamIds.includes(editing.id))
          .map(({ id }) => id)
      : [],
  }));
  const [isChecked, setIsChecked] = useState(false);
  const [create, creating] = useCreateTeamMutation();
  const [update, updating] = useUpdateTeamMutation();
  const candidates = team.members.filter(({ status }) => status !== 'disabled');
  const name = values.name.trim();

  return (
    <FormDialog
      title={editing ? `${SETTINGS_TEXT.EDIT_TEAM} · ${editing.name}` : SETTINGS_TEXT.NEW_TEAM}
      submitLabel={SETTINGS_TEXT.SAVE}
      size="drawer"
      error={creating.error ?? updating.error}
      isDisabled={creating.isLoading || updating.isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!name) return;
        const body = { ...values, name };
        const request = editing ? update({ id: editing.id, ...body }) : create(body);
        void request.then(({ data }) => {
          if (!data) return;
          notify.success(SETTINGS_TEXT.TEAM_SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextField
        label={SETTINGS_TEXT.TEAM_NAME}
        maxLength={SHORT_NAME_MAX}
        isRequired
        value={values.name}
        error={isChecked && !name ? SETTINGS_TEXT.TEAM_REQUIRED : undefined}
        onChange={({ target }) => setValues({ ...values, name: target.value })}
      />
      <CheckboxList
        label={SETTINGS_TEXT.TEAMS_MEMBERS}
        options={candidates.map(({ id, name: label }) => ({ value: id, label }))}
        values={values.member_ids}
        onChange={(memberIds) =>
          setValues({
            ...values,
            member_ids: memberIds,
            // The lead must stay a member
            lead_user_id:
              values.lead_user_id && memberIds.includes(values.lead_user_id)
                ? values.lead_user_id
                : null,
          })
        }
      />
      <SelectField
        label={SETTINGS_TEXT.TEAM_LEAD}
        options={[
          { value: NO_LEAD, label: SETTINGS_TEXT.NO_LEAD },
          ...candidates
            .filter(({ id }) => values.member_ids.includes(id))
            .map(({ id, name: label }) => ({ value: id, label })),
        ]}
        value={values.lead_user_id ?? NO_LEAD}
        onChange={(leadUserId) => setValues({ ...values, lead_user_id: leadUserId || null })}
      />
    </FormDialog>
  );
}
