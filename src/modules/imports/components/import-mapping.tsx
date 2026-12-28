import { ArrowRight } from 'lucide-react';
import { SelectField } from '@/shared/components/ui/select';
import { Table } from '@/shared/components/ui/table';
import { MAPPING_HEADERS } from '../imports.constants';
import type { ImportMappingProps } from '../imports.types';

const CELL = 'px-1.5 py-1.5';

export function ImportMapping({ fields, columns, onChange }: ImportMappingProps) {
  return (
    <Table headers={MAPPING_HEADERS} sort={undefined} onSort={() => undefined}>
      {columns.map(({ source, sample, field }) => (
        <tr key={source}>
          <td className={`${CELL} pl-3 font-medium`}>{source}</td>
          <td className={`${CELL} text-muted`}>
            <span className="flex items-center gap-2">
              {sample}
              <ArrowRight size={13} />
            </span>
          </td>
          <td className={`${CELL} w-56`}>
            <SelectField
              label={source}
              options={fields}
              value={field}
              onChange={(value) => onChange(source, value || 'skip')}
            />
          </td>
        </tr>
      ))}
    </Table>
  );
}
