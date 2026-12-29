'use client';

import { useState } from 'react';
import type { Permission } from '@/modules/auth';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import { notify } from '@/shared/utils/notify';
import { useCreateRoleMutation, useUpdateRoleMutation } from '../settings.api';
import { PERMISSION_ROWS, SETTINGS_TEXT } from '../settings.constants';
import type { RoleDialogProps } from '../settings.types';
import { isGranted } from '../settings.utils';

// "View own leads only" is what a role has without "View all leads", so it is not a choice
const CHOICES = PERMISSION_ROWS.filter(({ without }) => !without);
const GROUPS = [...new Set(CHOICES.map(({ group }) => group))];
const SHOWN = new Set<Permission>(PERMISSION_ROWS.flatMap(({ needs }) => needs));

/** Adds a custom role, or edits the name and permissions of a role. */
export function RoleDialog({ role, onClose }: RoleDialogProps) {
  const [name, setName] = useState(role?.name ?? '');
  const [chosen, setChosen] = useState<string[]>(() =>
    role ? CHOICES.filter((row) => isGranted(role.permissions, row)).map(({ label }) => label) : [],
  );
  const [isChecked, setIsChecked] = useState(false);
  const [createRole, created] = useCreateRoleMutation();
  const [updateRole, updated] = useUpdateRoleMutation();
  const { isLoading, error } = role ? updated : created;

  return (
    <FormDialog
      title={role ? `${SETTINGS_TEXT.EDIT_ROLE}: ${role.name}` : SETTINGS_TEXT.CUSTOM_TITLE}
      submitLabel={SETTINGS_TEXT.SAVE}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!name.trim()) return;
        // Permissions the matrix does not show stay as they are
        const permissions = new Set<Permission>([
          'leads.view',
          ...(role?.permissions ?? []).filter((permission) => !SHOWN.has(permission)),
        ]);
        CHOICES.filter(({ label }) => chosen.includes(label)).forEach(({ needs }) =>
          needs.forEach((permission) => permissions.add(permission)),
        );
        const body = { name: name.trim(), permissions: [...permissions] };
        void (role ? updateRole({ id: role.id, ...body }) : createRole(body)).then(({ data }) => {
          if (!data) return;
          notify.success(role ? SETTINGS_TEXT.ROLE_UPDATED : SETTINGS_TEXT.ROLE_SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextField
        label={SETTINGS_TEXT.ROLE_NAME}
        maxLength={SHORT_NAME_MAX}
        value={name}
        error={isChecked && !name.trim() ? SETTINGS_TEXT.REQUIRED_NAME : undefined}
        onChange={({ target }) => setName(target.value)}
      />
      <p className="text-muted text-xs">{SETTINGS_TEXT.ROLE_HINT}</p>
      {GROUPS.map((group) => (
        <fieldset key={group} className="flex flex-col gap-1.5">
          <legend className="text-muted mb-1 text-caption font-semibold uppercase">{group}</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {CHOICES.filter((row) => row.group === group).map(({ label }) => (
              <label key={label} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={chosen.includes(label)}
                  onChange={({ target }) =>
                    setChosen(
                      target.checked ? [...chosen, label] : chosen.filter((item) => item !== label),
                    )
                  }
                  className="accent-primary size-4"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </FormDialog>
  );
}
