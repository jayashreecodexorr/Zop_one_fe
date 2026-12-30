import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import type { NextStepFieldsProps } from './lead-detail.types';
import { NEXT_ACTION_TEXT, NEXT_ACTION_TYPES } from './lead-flow.constants';

/** The limit of the backend. */
const TITLE_MAX_LENGTH = 160;

/** Type, title and due time of a next step: Call, Message, Email or Task. */
export function NextStepFields({
  values,
  hasType = true,
  isChecked,
  onChange,
}: NextStepFieldsProps) {
  const errorOf = (value: string) =>
    isChecked && !value.trim() ? VALIDATION_TEXT.REQUIRED : undefined;
  return (
    <>
      {hasType && (
        <SelectField
          label={NEXT_ACTION_TEXT.TYPE}
          options={NEXT_ACTION_TYPES}
          value={values.type ?? ''}
          onChange={(type) => type && onChange({ type })}
        />
      )}
      <TextField
        label={NEXT_ACTION_TEXT.TITLE}
        placeholder={NEXT_ACTION_TEXT.TITLE_PLACEHOLDER}
        value={values.title}
        maxLength={TITLE_MAX_LENGTH}
        error={errorOf(values.title)}
        onChange={({ target }) => onChange({ title: target.value })}
      />
      <TextField
        type="datetime-local"
        label={NEXT_ACTION_TEXT.DUE_AT}
        value={values.due_at}
        error={errorOf(values.due_at)}
        onChange={({ target }) => onChange({ due_at: target.value })}
      />
    </>
  );
}
