import { NextStepFields, useLeadOptions, usePeople } from '@/modules/leads';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TASKS_TEXT } from '../tasks.constants';
import type { TaskFieldsProps } from '../tasks.types';

/** Type, title, due time and person of a task. */
export function TaskFields({ values, hasOwner = false, isChecked, onChange }: TaskFieldsProps) {
  const { optionsOf } = useLeadOptions();
  const { options: people } = usePeople();

  return (
    <>
      <SelectField
        label={TASKS_TEXT.TYPE}
        options={optionsOf('task_type', values.task_type)}
        value={values.task_type}
        onChange={(type) => type && onChange({ task_type: type })}
      />
      <NextStepFields
        values={values}
        hasType={false}
        isChecked={isChecked}
        onChange={({ title = values.title, due_at: dueAt = values.due_at }) =>
          onChange({ title, due_at: dueAt })
        }
      />
      {hasOwner && (
        <SearchSelectField
          label={TASKS_TEXT.ASSIGNED_TO}
          placeholder={TASKS_TEXT.OWNER_OF_LEAD}
          options={people}
          value={values.assigned_to}
          onChange={(id) => onChange({ assigned_to: id })}
        />
      )}
    </>
  );
}
