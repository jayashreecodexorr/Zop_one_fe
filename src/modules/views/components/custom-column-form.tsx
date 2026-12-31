import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { useCreateCustomColumnMutation, useRenameCustomColumnMutation } from '../views.api';
import { CUSTOM_COLUMNS_TEXT, CUSTOM_TYPES } from '../views.constants';
import type { CustomColumnFormProps, CustomColumnType } from '../views.types';

/** Adds a column with a name and a type; an existing one can only be renamed. */
export function CustomColumnForm({ list, column, onClose }: CustomColumnFormProps) {
  const [create, creating] = useCreateCustomColumnMutation();
  const [rename, renaming] = useRenameCustomColumnMutation();
  const [type, setType] = useState<CustomColumnType>('text');
  const { field, submit } = useForm(
    { label: column?.label ?? '' },
    { label: (label) => (label.trim() ? undefined : CUSTOM_COLUMNS_TEXT.NAME_REQUIRED) },
  );

  return (
    <FormDialog
      title={column ? CUSTOM_COLUMNS_TEXT.EDIT_TITLE : CUSTOM_COLUMNS_TEXT.ADD}
      submitLabel={column ? COMMON_TEXT.SAVE : COMMON_TEXT.ADD}
      isBusy={creating.isLoading || renaming.isLoading}
      error={creating.error ?? renaming.error}
      onSubmit={submit(async (values) => {
        const label = values.label.trim();
        const { data } = column
          ? await rename({ list, key: column.key, label })
          : await create({ list, label, type });
        if (!data) return;
        notify.success(column ? CUSTOM_COLUMNS_TEXT.RENAMED : CUSTOM_COLUMNS_TEXT.ADDED);
        onClose();
      })}
      onClose={onClose}
    >
      <TextField
        label={CUSTOM_COLUMNS_TEXT.NAME}
        maxLength={SHORT_NAME_MAX}
        isRequired
        {...field('label')}
      />
      {!column && (
        <SelectField
          label={CUSTOM_COLUMNS_TEXT.TYPE}
          options={CUSTOM_TYPES}
          value={type}
          onChange={(next) => next && setType(next)}
        />
      )}
    </FormDialog>
  );
}
