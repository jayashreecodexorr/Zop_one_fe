import { CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { useCompleteTaskMutation } from '../tasks.api';
import { TASKS_TEXT } from '../tasks.constants';
import type { TaskDoneDialogProps } from '../tasks.types';
import { newTask } from '../tasks.utils';
import { TaskFields } from './task-fields';

/** Ticking a task asks for the next step, which stays with the same person. */
export function TaskDoneDialog({ task, onClose }: TaskDoneDialogProps) {
  const [values, setValues] = useState(newTask);
  const [hasNothingNext, setHasNothingNext] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [complete, { isLoading, error }] = useCompleteTaskMutation();

  return (
    <FormDialog
      title={TASKS_TEXT.DONE_TITLE}
      submitLabel={TASKS_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!hasNothingNext && (!values.title.trim() || !values.due_at)) return;
        const next = hasNothingNext ? null : values;
        void complete({ id: task.id, next }).then(({ data }) => {
          if (!data) return;
          notify.success(TASKS_TEXT.SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted">
        <span className="text-success mb-1 flex items-center gap-1.5 font-medium">
          <CircleCheck size={16} className="shrink-0" />
          {TASKS_TEXT.DONE} {task.title} · {task.customer}
        </span>
        {TASKS_TEXT.HINT}
      </p>
      {!hasNothingNext && (
        <TaskFields
          values={values}
          isChecked={isChecked}
          onChange={(patch) => setValues((current) => ({ ...current, ...patch }))}
        />
      )}
      <label className="flex items-center gap-2 text-xs">
        <input
          type="checkbox"
          checked={hasNothingNext}
          onChange={({ target }) => setHasNothingNext(target.checked)}
          className="accent-primary size-3.5"
        />
        {TASKS_TEXT.NOTHING_NEXT}
      </label>
    </FormDialog>
  );
}
