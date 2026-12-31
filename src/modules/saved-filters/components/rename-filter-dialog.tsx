import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { useUpdateSavedFilterMutation } from '../saved-filters.api';
import { SAVED_FILTER_TEXT } from '../saved-filters.constants';
import type { RenameFilterDialogProps } from '../saved-filters.types';

export function RenameFilterDialog({ filter, onClose }: RenameFilterDialogProps) {
  const [updateFilter, { isLoading, error }] = useUpdateSavedFilterMutation();
  const { field, submit } = useForm(
    { name: filter.name },
    { name: (name) => (name.trim() ? undefined : SAVED_FILTER_TEXT.NAME_REQUIRED) },
  );

  return (
    <FormDialog
      title={SAVED_FILTER_TEXT.RENAME_TITLE}
      submitLabel={COMMON_TEXT.SAVE}
      isBusy={isLoading}
      error={error}
      onSubmit={submit(async ({ name }) => {
        const { data } = await updateFilter({ id: filter.id, name: name.trim() });
        if (!data) return;
        notify.success(SAVED_FILTER_TEXT.RENAMED);
        onClose();
      })}
      onClose={onClose}
    >
      <TextField
        label={SAVED_FILTER_TEXT.NAME}
        maxLength={SHORT_NAME_MAX}
        isRequired
        {...field('name')}
      />
    </FormDialog>
  );
}
