import { Form } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { useCreateSavedFilterMutation } from '../saved-filters.api';
import { SAVED_FILTER_TEXT } from '../saved-filters.constants';
import type { NewFilterFormProps } from '../saved-filters.types';

/** The name of a new saved filter. */
export function NewFilterForm({ list, view, onSaved, onClose }: NewFilterFormProps) {
  const [createFilter, { isLoading, error }] = useCreateSavedFilterMutation();
  const { field, submit } = useForm(
    { name: '' },
    { name: (name) => (name.trim() ? undefined : SAVED_FILTER_TEXT.NAME_REQUIRED) },
  );

  return (
    <Form
      submitLabel={SAVED_FILTER_TEXT.SAVE}
      isBusy={isLoading}
      error={error}
      onCancel={onClose}
      onSubmit={submit(async ({ name }) => {
        const { data } = await createFilter({ list, view, name: name.trim() });
        if (!data) return;
        onSaved(data.id);
        notify.success(SAVED_FILTER_TEXT.SAVED);
        onClose();
      })}
    >
      <TextField
        label={SAVED_FILTER_TEXT.NAME}
        maxLength={SHORT_NAME_MAX}
        isRequired
        autoFocus
        {...field('name')}
      />
    </Form>
  );
}
