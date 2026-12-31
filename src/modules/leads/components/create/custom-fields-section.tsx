import type { TableColumn } from '@/shared/types/table-column.types';
import { FormInput } from './form-field';
import { FormSection } from './form-section';
import { CREATE_LEAD_TEXT, LAST_DAY } from './lead-create.constants';
import type { CustomFieldsSectionProps } from './lead-create.types';

const inputOf = (type: TableColumn['type']) => {
  if (type === 'date') return { type: 'date', max: LAST_DAY };
  if (type === 'money') return { inputMode: 'decimal', prefix: CREATE_LEAD_TEXT.CURRENCY } as const;
  return type === 'number' ? ({ inputMode: 'decimal' } as const) : {};
};

/** One field for each custom column of the leads table; none is required. */
export function CustomFieldsSection({ columns, values, onChange }: CustomFieldsSectionProps) {
  if (columns.length === 0) return null;
  return (
    <FormSection title={CREATE_LEAD_TEXT.CUSTOM}>
      {columns.map(({ key, label, type }) => (
        <FormInput
          key={key}
          label={label}
          {...inputOf(type)}
          value={values[key] ?? ''}
          onChange={({ target }) => onChange(key, target.value)}
        />
      ))}
    </FormSection>
  );
}
