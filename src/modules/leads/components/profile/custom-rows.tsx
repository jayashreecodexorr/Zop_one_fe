import { customValueText, useCustomFields } from '@/modules/views';
import type { CustomRowsProps } from '../../lead-profile.types';

/** What is filled in the custom columns of this lead, as rows of Lead Details. */
export function CustomRows({ leadId }: CustomRowsProps) {
  const { columns, values } = useCustomFields('leads', leadId);

  return columns.map(({ key, label, type }) => (
    <div key={key} className="contents">
      <dt className="text-muted pr-2 break-words">{label}</dt>
      <dd className="font-semibold break-words">{customValueText(type, values[key] ?? '')}</dd>
    </div>
  ));
}
