import { Card } from '@/shared/components/ui/card';
import { ProgressBar } from '@/shared/components/ui/progress-bar';
import { Table } from '@/shared/components/ui/table';
import { REPORTS_TEXT, SALES_HEADERS } from '../reports.constants';
import type { ReportTabProps } from '../reports.types';
import { percentOf } from '../reports.utils';

const CELL = 'px-1.5 py-2';

export function SalesTab({ report }: ReportTabProps) {
  return (
    <Card title={REPORTS_TEXT.SALES_VS_TARGET}>
      <Table headers={SALES_HEADERS} sort={undefined} onSort={() => undefined}>
        {report.sales.map(({ user, sold, target }) => (
          <tr key={user.id} className="hover:bg-slate-50">
            <td className={`${CELL} pl-3 font-medium`}>{user.name}</td>
            <td className={CELL}>{sold}</td>
            <td className={CELL}>{target}</td>
            <td className={CELL}>
              <span className="flex items-center gap-2">
                <span className="flex-1">
                  <ProgressBar
                    value={sold}
                    max={target}
                    tone={sold >= target ? 'success' : 'primary'}
                  />
                </span>
                <span className="text-muted w-10 text-right">{percentOf(sold, target)}%</span>
              </span>
            </td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}
