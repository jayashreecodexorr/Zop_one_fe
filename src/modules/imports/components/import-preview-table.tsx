import { Badge } from '@/shared/components/ui/badge';
import { Table } from '@/shared/components/ui/table';
import { IMPORT_RESULTS, IMPORT_TEXT, IMPORT_TYPES } from '../imports.constants';
import type { ImportPreviewProps } from '../imports.types';

const CELL = 'px-1.5 py-2';

/** The first rows of the file with what happens to each; the columns follow the type. */
export function ImportPreviewTable({ preview }: ImportPreviewProps) {
  const { counts } = preview;
  const columns = IMPORT_TYPES[preview.type].preview;
  const headers = [{ label: IMPORT_TEXT.ROW }, ...columns, { label: IMPORT_TEXT.RESULT }];

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <p className="flex flex-wrap gap-2 text-xs">
        <Badge tone="success">
          {counts.new} {IMPORT_TEXT.READY}
        </Badge>
        <Badge tone="info">
          {counts.update} {IMPORT_TEXT.UPDATE}
        </Badge>
        <Badge tone="neutral">
          {counts.skip} {IMPORT_TEXT.REPEAT}
        </Badge>
        <Badge tone="danger">
          {counts.error} {IMPORT_TEXT.ERROR}
        </Badge>
        <span className="text-muted self-center">
          {preview.file_name} • {preview.rows.length} {IMPORT_TEXT.OF} {preview.total_rows}{' '}
          {IMPORT_TEXT.ROWS}
        </span>
      </p>
      <Table headers={headers} sort={undefined} onSort={() => undefined}>
        {preview.rows.map(({ row, values, result, message }) => (
          <tr key={row}>
            <td className={`${CELL} text-muted pl-3`}>{row}</td>
            {columns.map(({ label, fields, className }) => (
              <td key={label} className={`${CELL} ${className ?? ''}`}>
                {fields
                  .map((field) => values[field])
                  .filter(Boolean)
                  .join(' ')}
              </td>
            ))}
            <td className={CELL}>
              <Badge tone={IMPORT_RESULTS[result].tone}>{IMPORT_RESULTS[result].label}</Badge>
              {message && <span className="text-danger mt-0.5 block text-xs">{message}</span>}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
