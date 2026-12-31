import { useState } from 'react';
import { Form } from '@/shared/components/ui/form';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/utils/notify';
import { useUpdateSavedFilterMutation } from '../saved-filters.api';
import { SAVED_FILTER_TEXT } from '../saved-filters.constants';
import type { ReplaceFilterFormProps } from '../saved-filters.types';

/** Puts what the bar shows into the saved filter the user picks; the open one is picked already. */
export function ReplaceFilterForm({
  view,
  saved,
  openId,
  onSaved,
  onClose,
}: ReplaceFilterFormProps) {
  const [updateFilter, { isLoading, error }] = useUpdateSavedFilterMutation();
  const [pickedId, setPickedId] = useState(openId);

  const save = async () => {
    if (!pickedId) return;
    const { data } = await updateFilter({ id: pickedId, view });
    if (!data) return;
    onSaved(data.id);
    notify.success(SAVED_FILTER_TEXT.SAVED);
    onClose();
  };

  return (
    <Form
      submitLabel={SAVED_FILTER_TEXT.SAVE}
      isBusy={isLoading}
      isDisabled={!pickedId}
      error={error}
      onCancel={onClose}
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <fieldset disabled={isLoading}>
        <legend className="mb-1.5 text-xs font-medium">{SAVED_FILTER_TEXT.REPLACE}</legend>
        <div className="max-h-56 overflow-y-auto">
          {saved.map(({ id, name }) => (
            <label
              key={id}
              className={cn(
                'flex h-9 items-center gap-2.5 rounded-md px-2 text-button hover:bg-slate-50',
                id === pickedId && 'bg-tint font-medium',
              )}
            >
              <input
                type="radio"
                name="saved-filter"
                checked={id === pickedId}
                onChange={() => setPickedId(id)}
                className="accent-primary size-4 shrink-0"
              />
              <span className="truncate">{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </Form>
  );
}
